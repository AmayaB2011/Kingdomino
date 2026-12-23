let socket = io(); 
let hostName;
let selectedColour = null;
let takenColours = [];
let colourConfirmed = false;

if (window.innerWidth <= 800) {
    document.querySelectorAll("button").forEach(button => {
        if (button.offsetWidth > 0 && button.offsetHeight > 0) {
            button.style.width = `${button.offsetWidth * 1.5}px`;
            button.style.height = `${button.offsetHeight * 1.5}px`;
            button.style.fontSize = `${parseFloat(getComputedStyle(button).fontSize) * 1.5}px`;
        }
    });
}

function hostButton() {
    document.getElementById('buttonContainer').style.display = 'none';
    document.getElementById('host').style.display = 'flex';
}
function joinButton() {
    document.getElementById('buttonContainer').style.display = 'none';
    document.getElementById('join').style.display = 'flex';
}

function hostGame() {
    if (document.getElementById('hostNameInput').value == '') {
        document.getElementById('error').innerText = 'Please Enter a Name';
    } else {
        socket.emit("hostingGame", document.getElementById('hostNameInput').value);
        hostName = document.getElementById('hostNameInput').value.toLowerCase();
    }
}
function joinGame() {
    if (document.getElementById("joinNameInput").value.trim().toLowerCase() === "") {
        document.getElementById("error").innerText = "Please Enter a Name";
    } else if (document.getElementById("gameCode").value.trim().toLowerCase() === "") {
        document.getElementById("error").innerText = "Please Enter the Host's Name";
    } else {
        hostName = document.getElementById("gameCode").value.trim().toLowerCase();
        socket.emit("joiningGame", {host: hostName, playerName: document.getElementById("joinNameInput").value.trim().toLowerCase()});
    }
}

const oldHostId = sessionStorage.getItem("lobbyHostId");
if (oldHostId && performance.getEntriesByType('navigation')[0].type === 'reload') {
    socket.emit('hostRefreshed', oldHostId);
}
sessionStorage.removeItem("lobbyHostId");

socket.on('tryStart', (success) => {
    if (!success) {
        document.getElementById('error').innerText = 'A game has already started with that name';
    } else {
        sessionStorage.setItem("lobbyHostId", socket.id);
        document.getElementById('error').innerText = '';
        document.getElementById('hostGame').style.display = 'none';
        document.getElementById('hostNameInput').style.display = 'none';
        document.getElementById('waitingForPlayers').style.display = 'flex';
    }
});

socket.on('tryJoin', (error) => {
    if (error != 'none') {
        document.getElementById('error').innerText = error;
    } else {
        document.getElementById('error').innerText = '';
        document.getElementById('waiting').style.display = 'block';
        document.getElementById('joinNameInput').style.display = 'none';
        document.getElementById('gameCode').style.display = 'none';
        document.getElementById('joinGame').style.display = 'none';
    }
});

function startGame() {
    socket.emit('startGame', hostName);
}

socket.on('gameStarted', () => {
    document.getElementById('host').style.display = 'none';
    document.getElementById('join').style.display = 'none';
    document.getElementById('colours').style.display = 'flex';
});

socket.on('updatePlayers', (players) => {
    document.getElementById('players').innerHTML = '';
    players.forEach(player => {
        let li = document.createElement('li');
        li.textContent = player;
        document.getElementById('players').appendChild(li);
        if (document.getElementById('players').children.length > 1) {
            document.getElementById('startButton').style.display = 'block';
        }
    });
});

socket.on('hostLeft', () => {
    let onColourScreen = document.getElementById('colours').style.display === 'flex';
    document.getElementById(onColourScreen ? 'colourPrompt' : 'error').innerText = 'The host has left the game';
    document.getElementById('waiting').style.display = 'none';
    document.getElementById('confirmColourButton').disabled = true;
    colourConfirmed = true;
});

socket.on('roomExpired', () => {
    document.getElementById('text').innerText = 'The room expired because the game did not start within 3 minutes.';
});

document.querySelectorAll(".colour").forEach(option => {
    option.addEventListener("click", () => {
        let colour = option.dataset.colour;
        if (takenColours.includes(colour) || colourConfirmed) return;

        document.querySelectorAll(".colour").forEach(c => {
            c.classList.remove("selected");
        });
        selectedColour = colour;
        option.classList.add("selected");
        document.getElementById("confirmColourButton").disabled = false;
    });
});

function confirmColour() {
    if (!selectedColour || colourConfirmed) return;
    socket.emit("chooseColour", {host: hostName, colour: selectedColour}, error => {
        if (error !== "none") {
            document.getElementById("error").innerText = error;
        } else {
            colourConfirmed = true;
            document.getElementById("error").innerText = "";
            document.getElementById("colourPrompt").innerText = "Waiting for other players to choose...";
            document.getElementById("confirmColourButton").disabled = true;

            document.querySelectorAll(".colour").forEach(c => {
                c.classList.remove("selected");
                c.classList.add("disabled");
            });
        }
    });
}

socket.on("updateColours", players => {
    takenColours = players.filter(player => player.colour !== null).map(player => player.colour);
    document.querySelectorAll(".colour").forEach(option => {
        if (takenColours.includes(option.dataset.colour)) {
            option.classList.add("taken");

            if (selectedColour === option.dataset.colour && !colourConfirmed) {
                selectedColour = null;
                option.classList.remove("selected");

                document.getElementById("confirmColourButton").disabled = true;
                document.getElementById("error").innerText = "That colour has already been taken";
            }
        } else {
            option.classList.remove("taken");
        }
    });
});

socket.on("coloursReady", players => {
    sessionStorage.setItem("players", JSON.stringify(players));
    sessionStorage.setItem("myId", socket.id);
    location.href = "game.html";
});