let socket = io(); 
let rotation = 0;
let hidden = true;
let dragStarted = false;
let touchingLeft = false, touchingRight = false, touchingTop = false, touchingBottom = false;
let cursorOver, firstOver, lastPlace;
let possibleStartDrag = [];
let highlighted = [];
let placingTile = [];
let canPlace = [];
let direction = '';
let currentPlayer = '';
let flipped = false;
let pointerType = 'mouse';
let previewPair = null;
let order = [];
let turnIndex = 0;
let placeSet = 0;
let myTurn = false, hasPlaced = false, hasPicked = false;
let playerColours = {pink: '#B5536A', yellow: '#EBAF32', green: '#5AA33F', blue: '#298DBB'};
let players = JSON.parse(sessionStorage.getItem("players"));
let roomID = players[0].id;
let tileSets = [[], []];
let connectedBefore = false;
let thisPlayer = players.find(player => player.id === sessionStorage.getItem("myId"));
let isHost = sessionStorage.getItem("myId") === roomID;

for (let i = 0; i < players.length; i++) {
    players[i].name = players[i].name.charAt(0).toUpperCase() + players[i].name.slice(1);
}
for (let i = 0; i < players.length; i++) {
    players[i].colour = Object.keys(playerColours).find(key => playerColours[key].toLowerCase() === players[i].colour.toLowerCase());
}

let castle = document.createElement('img');
castle.classList.add('castle');
castle.alt = 'castle';
castle.src = `Images/${thisPlayer.colour}Castle.png`;
document.getElementsByClassName('place')[12].appendChild(castle);

socket.emit("setPage", location.pathname);
socket.emit('createRoom', players, sessionStorage.getItem("myId"));
socket.emit('getTiles', [roomID, 0, players]);
socket.emit('getTiles', [roomID, 1, players]);

new ResizeObserver(updateSize).observe(document.querySelector(".tile"));
updateSize();

for (let i = 0; i < 25; i++) {
    document.getElementsByClassName('place')[i].addEventListener('mouseenter', () => { if (pointerType === 'mouse') hover(i); });
    document.getElementsByClassName('place')[i].addEventListener('click', () => pressPlace(i));
    document.getElementsByClassName('place')[i].addEventListener('mouseleave', () => {
        if (pointerType !== 'mouse') return;
        for (let j = 0; j < 25; j++) {
            if (document.getElementById('stopMove').style.display != 'flex' && document.getElementById('second').style.display != 'flex') {
                document.getElementsByClassName('place')[j].style.setProperty('--after-border-top', 'none');
                document.getElementsByClassName('place')[j].style.setProperty('--after-border-bottom', 'none');
                document.getElementsByClassName('place')[j].style.setProperty('--after-border-left', 'none');
                document.getElementsByClassName('place')[j].style.setProperty('--after-border-right', 'none');
                document.getElementsByClassName('place')[j].style.backgroundColor = '';
            }
        }
    });
}
updatePlacingTile();

document.addEventListener('pointerdown', event => {
    pointerType = event.pointerType || 'mouse';
    if (!event.target.closest('.place')) clearPreview();
});

socket.on('restart', () => location.reload());
socket.on('gameClosed', () => endGame('This game is no longer running'));
socket.on('startTurn', index => startTurn(index));

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && socket.connected) resync();
});

socket.on('connect', () => {
    if (connectedBefore) resync();
    connectedBefore = true;
});

socket.on('hostLeft', () => {
    if (isHost) location.href = 'index.html';
    else endGame('The host has left the game');
});

socket.on('giveTiles', ([tiles, srcs, set]) => {
    tileSets[set] = tiles;
    for (let i = 0; i < tiles.length; i++) {
        let element = document.getElementById('tiles').children[set].children[i];
        if (element.children.length > 0) continue;
        showTile(element, tiles[i], srcs[i]);
    }
});

socket.on('starting', (gameRoom) => {
    currentPlayer = gameRoom.currentPlayer;
    if (currentPlayer === thisPlayer.name.toLowerCase()) document.getElementById('smallText').innerText = 'You get to go first! Choose your tile from the first set below';

    let tiles = document.getElementById('tiles').children[0].children;
    for (let i = 0; i < tiles.length; i++) {
        tiles[i].addEventListener('click', () => {
            if (document.getElementById('tiles').children[0].children[i].children.length > 1) {
                let tile = document.getElementById('tiles').children[0].children[i];
                if (currentPlayer === thisPlayer.name.toLowerCase() && getComputedStyle(tile).borderColor === 'rgb(255, 255, 255)') {
                    document.getElementById('smallText').innerText = 'Waiting for other players...';
                    socket.emit('selected', [i, roomID, thisPlayer, tile.children[0].src, tile.children[1].src, tileSets[0][i].ranking]);
                }
            }
        });
    }

    [...document.getElementById('tiles').children].forEach((set, setIndex) => {
        [...set.children].forEach((tile, i) => tile.addEventListener('click', () => pickNextTile(setIndex, i)));
    });
});

socket.on('playerMoved', ([place, player]) => {
    document.getElementById('tiles').children[0].children[place].style.border = `5px solid ${playerColours[player.colour]}`;
});

socket.on('nextPlayer', player => {
    currentPlayer = player;
    if (currentPlayer === thisPlayer.name.toLowerCase()) {
        document.getElementById('smallText').innerText =  'Your turn! Choose your tile from the first set below';
    } else {
        document.getElementById('smallText').innerText = `Waiting for ${currentPlayer.charAt(0).toUpperCase() + currentPlayer.slice(1)} to choose a tile...`;
    }
});

socket.on('endRound', serverOrder => {
    order = serverOrder;
    currentPlayer = '';
    placeSet = 0;
    discardUnpicked(placeSet);
    startTurn(0);
});

socket.on('newRound', ({set, next, order: newOrder}) => {
    let tiles = document.getElementById('tiles').children[set].children;
    tileSets[set] = next.tiles;
    for (let i = 0; i < tiles.length; i++) {
        tiles[i].replaceChildren();
        tiles[i].style.border = '5px solid #FFF';
        if (next.tiles[i]) showTile(tiles[i], next.tiles[i], next.srcs[i]);
    }
    document.getElementById('tiles').children[set].style.visibility = next.tiles.length ? '' : 'hidden';
    placeSet = 1 - set;
    discardUnpicked(placeSet);
    order = newOrder;
    startTurn(0);
});

socket.on('restore', ({sets, turn, currentPlayer: choosing, kingdom}) => {
    document.getElementById('nextTile').replaceChildren();
    closeDiscard();
    myTurn = false;
    let me = thisPlayer.name.toLowerCase();
    tileSets = sets.map(set => set.tiles);
    sets.forEach((set, setIndex) => {
        document.getElementById('tiles').children[setIndex].style.visibility = set.tiles.length ? '' : 'hidden';
        [...document.getElementById('tiles').children[setIndex].children].forEach((element, i) => {
            let owner = players.find(p => p.name.toLowerCase() === set.owners[i]);
            element.replaceChildren();
            element.style.border = `5px solid ${owner ? playerColours[owner.colour] : '#FFF'}`;
            if (set.visible[i]) showTile(element, set.tiles[i], set.srcs[i]);
        });
    });
    if (document.querySelector('#kingdom .place img:not(.castle)')) saveKingdom();
    else if (kingdom) restoreKingdom(kingdom);

    let text = document.getElementById('smallText');
    let capital = word => word.charAt(0).toUpperCase() + word.slice(1);
    if (!turn) {
        currentPlayer = choosing;
        text.innerText = choosing === me ? 'Your turn! Choose your tile from the first set below' : `Waiting for ${capital(choosing)} to choose a tile...`;
        return;
    }

    currentPlayer = '';
    ({order, index: turnIndex, placeSet} = turn);
    let entry = order[turnIndex];
    myTurn = entry.player === me;
    hasPlaced = turn.placed;
    hasPicked = turn.picked;
    if (!myTurn) {
        text.innerText = `${capital(entry.player)}'s turn`;
    } else if (!hasPlaced) {
        let tile = tileSets[placeSet].find(t => t.ranking === entry.ranking);
        showTile(document.getElementById('nextTile'), tile, [entry.firstSrc, entry.secondSrc]);
        text.innerText = hasPicked ? 'Now place your tile in your kingdom' : 'Place your tile and choose another from the other set';
    } else {
        text.innerText = 'Now choose your next tile from the other set';
    }
    rotation = 0;
    positionTile();
    updatePlacingTile();
});

socket.on('nextTilePicked', ([slot, playerName]) => {
    let player = players.find(p => p.name.toLowerCase() === playerName);
    document.getElementById('tiles').children[1 - placeSet].children[slot].style.border = `5px solid ${playerColours[player.colour]}`;
});

socket.on('gameOver', scores => {
    myTurn = false;
    document.getElementById('smallText').innerText = `Game over! Your score is ${scores.find(s => s.name === thisPlayer.name.toLowerCase()).score}!`;
    showButton('lobbyButton');
    if (isHost) showButton('playAgainButton');
});

function resync() {
    socket.emit('resync', [roomID, sessionStorage.getItem('myId')]);
}

function showTile(element, tile, src) {
    [tile.left, tile.right].forEach((side, i) => {
        let img = document.createElement('img');
        img.alt = side.colour;
        img.classList.add(side.colour);
        img.src = src[i];
        img.dataset.crowns = side.crowns;
        element.appendChild(img);
    });
}

function showButton(id) {
    document.getElementById(id).style.display = 'inline-block';
}

function backToLobby() {
    socket.emit('leaveGame', roomID, () => location.href = 'index.html');
}

function playAgain() {
    socket.emit('playAgain', roomID, error => document.getElementById('smallText').innerText = error);
}

function endGame(message) {
    myTurn = false;
    currentPlayer = '';
    document.getElementById('nextTile').replaceChildren();
    canPlace = [];
    clearPreview();
    document.getElementById('smallText').innerText = message;
    document.getElementById('playAgainButton').style.display = 'none';
    showButton('lobbyButton');
}

function discardUnpicked(set) {
    [...document.getElementById('tiles').children[set].children].forEach(tile => {
        if (getComputedStyle(tile).borderColor === 'rgb(255, 255, 255)') tile.replaceChildren();
    });
}

function startTurn(index) {
    turnIndex = index;
    let turn = order[index];
    myTurn = turn.player === thisPlayer.name.toLowerCase();
    hasPlaced = false;
    closeDiscard();
    hasPicked = tileSets[1 - placeSet].length === 0;

    let slot = tileSets[placeSet].findIndex(tile => tile.ranking === turn.ranking);
    let tileElement = document.getElementById('tiles').children[placeSet].children[slot];
    tileElement.replaceChildren();
    tileElement.style.border = '5px solid #FFF';

    if (myTurn) {
        showTile(document.getElementById('nextTile'), tileSets[placeSet][slot], [turn.firstSrc, turn.secondSrc]);
        document.getElementById('smallText').innerText = hasPicked ? 'Last round! Place your tile' : 'Place your tile and choose another from the other set';
    } else {
        document.getElementById('smallText').innerText = `${turn.player.charAt(0).toUpperCase() + turn.player.slice(1)}'s turn`;
    }
    rotation = 0;
    positionTile();
    updatePlacingTile();
}

function restoreKingdom(kingdom) {
    [...document.getElementsByClassName('place')].forEach((place, i) => {
        place.replaceChildren();
        let saved = kingdom[i];
        if (!saved) return;
        let img = document.createElement('img');
        img.classList.add(saved.colour);
        img.alt = saved.colour;
        img.src = saved.src;
        img.dataset.crowns = saved.crowns;
        place.appendChild(img);
    });
}

function saveKingdom() {
    let kingdom = [...document.getElementsByClassName('place')].slice(0, 25).map(place => {
        let img = place.children[0];
        return img ? {colour: img.classList[0], crowns: Number(img.dataset.crowns || 0), src: img.getAttribute('src')} : null;
    });
    socket.emit('saveKingdom', [roomID, kingdom]);
}

function pickNextTile(set, slot) {
    let tile = document.getElementById('tiles').children[set].children[slot];
    if (set === placeSet || !myTurn || hasPicked || tile.children.length < 2) return;
    if (getComputedStyle(tile).borderColor !== 'rgb(255, 255, 255)') return;
    hasPicked = true;
    document.getElementById('smallText').innerText = hasPlaced ? 'Waiting for other players...' : 'Now place your tile in your kingdom';
    socket.emit('pickedNext', [roomID, thisPlayer.name.toLowerCase(), slot]);
}

function finishPlacing() {
    if (!myTurn || hasPlaced) return;
    hasPlaced = true;
    saveKingdom();
    document.getElementById('smallText').innerText = hasPicked ? 'Waiting for other players...' : 'Now choose your next tile from the other set';
    socket.emit('tilePlaced', [roomID, thisPlayer.name.toLowerCase()]);
}

function updateSize() {
    let size = Math.min(document.querySelector(".tile").offsetWidth, document.querySelector(".tile").offsetHeight) ;
    document.querySelectorAll(".place").forEach(place => {
        place.style.width = size + "px";
        place.style.height = size + "px";
    });
    let smaller = window.matchMedia("(max-width: 800px)").matches;
    document.getElementById('nextTile').style.width = (smaller ? size : size * 2) + "px";
    document.getElementById('nextTile').style.height = (smaller ? size * 2 : size) + "px";
    positionTile();
    updatePlacingTile();
}

function positionTile() {
    let tile = document.getElementById('nextTile');
    if (rotation % 180 === 90) {
        tile.style.transform = `translateX(${(tile.offsetHeight - tile.offsetWidth) / 2}px) translateY(${(tile.offsetWidth - tile.offsetHeight) / 2}px)rotate(${rotation}deg)`;
    } else {
        tile.style.transform = `rotate(${rotation}deg)`;
    }
    document.querySelectorAll('#nextTile img').forEach(img => {
        img.style.transform = `rotate(${-rotation}deg)`;
    });
}

function rotate() {
    rotation += 90;
    positionTile();
    updatePlacingTile();
}

function discard() {
    hidden = !hidden;
    document.getElementById('confirmDiscard').style.display = hidden ? 'none' : 'flex';
}

function closeDiscard() {
    hidden = true;
    document.getElementById('confirmDiscard').style.display = 'none';
}

function yesDiscard() {
    setTimeout(closeDiscard);
    if (document.getElementById('nextTile').children.length == 2) {
        document.getElementById('nextTile').children[1].remove();
        document.getElementById('nextTile').children[0].remove();
        updatePlacingTile();
        finishPlacing();
    }
}

function move() {
    clearPreview();
    document.querySelectorAll('#kingdom .place').forEach((place, i) => {
        if (place.children.length === 0) return;
        if ([0, 1, 2, 3, 4].includes(i)) touchingTop = true;
        if ([20, 21, 22, 23, 24].includes(i)) touchingBottom = true;
        if ([0, 5, 10, 15, 20].includes(i)) touchingLeft = true;
        if ([4, 9, 14, 19, 24].includes(i)) touchingRight = true;
    });
    if (touchingLeft && touchingRight && touchingTop && touchingBottom) {
        document.getElementById('second').style.display = 'flex';
        document.getElementById('stopMove').style.display = 'none';
    } else {
        document.getElementById('second').style.display = 'none';
        document.getElementById('stopMove').style.display = 'flex';
        updateKingdom();
        document.addEventListener('mousedown', startDrag);
        document.addEventListener('mousemove', drag);
        document.addEventListener('mouseup', endDrag);
        document.addEventListener('touchstart', startDrag);
        document.addEventListener('touchmove', drag);
        document.addEventListener('touchend', endDrag);
    }
}

function stopMove() {
    document.body.classList.remove('dragging');
    document.getElementById('stopMove').style.display = 'none';
    document.getElementById('second').style.display = 'none';
    document.removeEventListener('mousedown', startDrag);
    document.removeEventListener('mousemove', drag);
    document.removeEventListener('mouseup', endDrag);
    document.removeEventListener('touchstart', startDrag);
    document.removeEventListener('touchmove', drag);
    document.removeEventListener('touchend', endDrag);
    let place = document.getElementsByClassName('place');
    for (let i = 0; i < document.getElementsByClassName('place').length; i++) {
        place[i].style.border = '';
        place[i].style.cursor = 'default';
        if (document.getElementsByClassName('place')[i].children.length > 0) {
            place[i].style.setProperty('--after-border-left', 'none');
            place[i].style.setProperty('--after-border-right', 'none');
            place[i].style.setProperty('--after-border-top', 'none');
            place[i].style.setProperty('--after-border-bottom', 'none');
        }
    }
}

function toggleMove() {
    if (document.getElementById('stopMove').style.display == 'flex' || document.getElementById('second').style.display == 'flex') {
        stopMove();
    } else {
        move();
    }
}

function updatePlacesFilled() {
    possibleStartDrag = [];
    let places = [...kingdom.getElementsByClassName('place')];
    let filled = i => places[i] && places[i].children.length > 0;
    places.forEach((place, i) => {
        if (filled(i)) {
            possibleStartDrag.push(i);
        }
    });
}

function updateKingdom() {
    possibleStartDrag = [];
    let kingdom = document.getElementById('kingdom');
    let places = [...kingdom.getElementsByClassName('place')];
    places.forEach(place => {
        place.style.border = '';
        place.style.setProperty('--after-border-top', 'none');
        place.style.setProperty('--after-border-bottom', 'none');
        place.style.setProperty('--after-border-left', 'none');
        place.style.setProperty('--after-border-right', 'none');
    });

    let cols = getComputedStyle(kingdom).gridTemplateColumns.split(' ').length;
    let filled = i => places[i] && places[i].children.length > 0;
    places.forEach((place, i) => {
        let col = i % cols;
        let hasTop = i - cols >= 0 && filled(i - cols);
        let hasBottom = i + cols < places.length && filled(i + cols);
        let hasLeft = col > 0 && filled(i - 1);
        let hasRight = col < cols - 1 && filled(i + 1);
        if (filled(i)) {
            place.style.cursor = 'all-scroll';
            place.style.setProperty('--after-border-top', hasTop ? 'none' : '2px dashed #353535');
            place.style.setProperty('--after-border-bottom', hasBottom ? 'none' : '2px dashed #353535');
            place.style.setProperty('--after-border-left', hasLeft ? 'none' : '2px dashed #353535');
            place.style.setProperty('--after-border-right', hasRight ? 'none' : '2px dashed #353535');

            possibleStartDrag.push(i);
        } else {
            place.style.cursor = 'default';
            place.style.borderTop = hasTop ? 'none' : '1px solid #c0c0c0';
            place.style.borderBottom = hasBottom ? 'none' : '1px solid #c0c0c0';
            place.style.borderLeft = hasLeft ? 'none' : '1px solid #c0c0c0';
            place.style.borderRight = hasRight ? 'none' : '1px solid #c0c0c0';
        }
    });
    [0, 1, 2, 3, 4].forEach(i => places[i].style.setProperty('--after-border-top', 'none'));
    [20, 21, 22, 23, 24].forEach(i => places[i].style.setProperty('--after-border-bottom', 'none'));
    [0, 5, 10, 15, 20].forEach(i => places[i].style.setProperty('--after-border-left', 'none'));
    [4, 9, 14, 19, 24].forEach(i => places[i].style.setProperty('--after-border-right', 'none'));
    [0, 1, 2, 3, 4].forEach(i => places[i].style.borderTop = 'none');
    [20, 21, 22, 23, 24].forEach(i => places[i].style.borderBottom = 'none');
    [0, 5, 10, 15, 20].forEach(i => places[i].style.borderLeft = 'none');
    [4, 9, 14, 19, 24].forEach(i => places[i].style.borderRight = 'none');
}

function clearHighlight() {
    highlighted.forEach(place => place.style.backgroundColor = '');
    highlighted = [];
}

function getMovement() {
    let places = Array.from(document.getElementsByClassName('place'));
    let from = places.indexOf(firstOver);
    let to = places.indexOf(cursorOver);
    let fromRow = Math.floor(from / 5), fromCol = from % 5;
    let toRow = Math.floor(to / 5), toCol = to % 5;
    let rows = possibleStartDrag.map(i => Math.floor(i / 5));
    let cols = possibleStartDrag.map(i => i % 5);
    return {
        left: Math.min(Math.max(0, fromCol - toCol), Math.min(...cols)),
        right: Math.min(Math.max(0, toCol - fromCol), 4 - Math.max(...cols)),
        up: Math.min(Math.max(0, fromRow - toRow), Math.min(...rows)),
        down: Math.min(Math.max(0, toRow - fromRow), 4 - Math.max(...rows))
    };
}

function highlightShape() {
    clearHighlight();
    if (!firstOver || !cursorOver) return;
    let places = document.getElementsByClassName('place');
    let m = getMovement();
    possibleStartDrag.forEach(i => {
        let place = places[i - m.left + m.right - (m.up * 5) + (m.down * 5)];
        place.style.backgroundColor = '#e0e0e0';
        highlighted.push(place);
    });
}

function startDrag(event) {
    if (event.target.closest('button, .icon')) return;
    if (!event.target.closest('.place')) return;
    if (!possibleStartDrag.includes(Array.from(event.target.closest('.place').parentElement.children).indexOf(event.target.closest('.place')))) return;
    dragStarted = true;
    firstOver = event.target.closest('.place');
    document.body.classList.add('dragging');
}

function drag(event) {
    if (!dragStarted) return;
    let x = event.clientX ?? event.touches[0]?.clientX;
    let y = event.clientY ?? event.touches[0]?.clientY;
    cursorOver = document.elementFromPoint(x, y)?.closest('.place');
    if (cursorOver !== lastPlace) {
        lastPlace = cursorOver;
        highlightShape();
    }
}

function endDrag() {
    if (!dragStarted) return;
    dragStarted = false;
    clearHighlight();
    if (firstOver != undefined && cursorOver != undefined) {
        let movement = getMovement();
        let tiles = possibleStartDrag.map(i => ({from: i, children: [...document.getElementsByClassName('place')[i].children]}));
        tiles.forEach(tile => { document.getElementsByClassName('place')[tile.from].innerHTML = ''; });
        tiles.forEach(tile => {
            let newPosition = tile.from - movement.left + movement.right - (movement.up * 5) + (movement.down * 5);
            let destination = document.getElementsByClassName('place')[newPosition];
            tile.children.forEach(child => {
                destination.appendChild(child);
            });
        });
        saveKingdom();
    }
    firstOver = undefined;
    cursorOver = undefined;
    lastPlace = undefined;
    updateKingdom();
    updatePlacingTile();
    document.body.classList.remove('dragging');
}

function updatePlacingTile() {
    clearPreview();
    canPlace = [];
    if (document.getElementById('nextTile').children.length < 2) return;
    let firstColour = 'none';
    let secondColour = 'none';
    if (document.getElementById('nextTile').children.length > 1) {
        firstColour = document.getElementById('nextTile').children[0].classList[0];
        secondColour = document.getElementById('nextTile').children[1].classList[0];
    }
    let deg = rotation % 360;
    if (window.matchMedia('(max-width: 800px)').matches) {
        if (deg == 0 || deg == 180) direction = 'vertical';
        if (deg == 90 || deg == 270) direction = 'horizontal';
        if (deg == 0 ||deg == 270) placingTile = [firstColour, secondColour];
        if (deg == 90 || deg == 180) placingTile = [secondColour, firstColour];
        flipped = deg == 90 || deg == 180;
    } else {
        if (deg == 0 || deg == 180) direction = 'horizontal';
        if (deg == 90 || deg == 270) direction = 'vertical';
        if (deg == 0 ||deg == 90) placingTile = [firstColour, secondColour];
        if (deg == 180 || deg == 270) placingTile = [secondColour, firstColour];
        flipped = deg == 180 || deg == 270;
    }

    let places = document.getElementsByClassName('place');
    for (let i = 0; i < 25; i++) {
        if (places[i].children.length > 0) {
            let type = places[i].children[0].classList[0];
            const matches = (t) => t == type || type == 'castle';

            if (direction == 'horizontal' && i + 2 < 25 && places[i + 1].children.length == 0 && places[i + 2].children.length == 0 && ![3, 4, 8, 9, 13, 14, 18, 19, 23, 24].includes(i) && matches(placingTile[0])) {
                canPlace.push([i + 1, i + 2]);
            }
            if (direction == 'horizontal' && i >= 2 && places[i - 1].children.length == 0 && places[i - 2].children.length == 0 && ![0, 1, 5, 6, 10, 11, 15, 16, 20, 21].includes(i) && matches(placingTile[1])) {
                canPlace.push([i - 2, i - 1]);
            }
            if (direction == 'horizontal' && ![0, 1, 2, 3, 4].includes(i) && places[i - 5].children.length == 0) {
                if (matches(placingTile[0]) && places[i - 4].children.length == 0 && ![4, 9, 14, 19, 24].includes(i)) {
                    canPlace.push([i - 5, i - 4]);
                }
                if (matches(placingTile[1]) && ![0, 5, 10, 15, 20].includes(i) && places[i - 6].children.length == 0) {
                    canPlace.push([i - 6, i - 5]);
                }
            }
            if (direction == 'horizontal' && ![20, 21, 22, 23, 24].includes(i) && places[i + 5].children.length == 0) {
                if (matches(placingTile[1]) && places[i + 4].children.length == 0 && ![0, 5, 10, 15, 20].includes(i)) {
                    canPlace.push([i + 4, i + 5]);
                }
                if (matches(placingTile[0]) && ![4, 9, 14, 19, 24].includes(i) && places[i + 6].children.length == 0) {
                    canPlace.push([i + 5, i + 6]);
                }
            }
            if (direction == 'vertical' && i + 10 < 25 && places[i + 5].children.length == 0 && places[i + 10].children.length == 0 && matches(placingTile[0])) {
                canPlace.push([i + 5, i + 10]);
            }
            if (direction == 'vertical' && i >= 10 && places[i - 5].children.length == 0 && places[i - 10].children.length == 0 && matches(placingTile[1])) {
                canPlace.push([i - 10, i - 5]);
            }
            if (direction == 'vertical' && ![0, 5, 10, 15, 20].includes(i) && places[i - 1].children.length == 0) {
                if (matches(placingTile[0]) && i + 4 < 25 && places[i + 4].children.length == 0) {
                    canPlace.push([i - 1, i + 4]);
                }
                if (matches(placingTile[1]) && i >= 5 && places[i - 6].children.length == 0) {
                    canPlace.push([i - 6, i - 1]);
                }
            }
            if (direction == 'vertical' && ![4, 9, 14, 19, 24].includes(i) && places[i + 1].children.length == 0) {
                if (matches(placingTile[1]) && i >= 5 && places[i - 4].children.length == 0) {
                    canPlace.push([i - 4, i + 1]);
                }
                if (matches(placingTile[0]) && i + 6 < 25 && places[i + 6].children.length == 0) {
                    canPlace.push([i + 1, i + 6]);
                }
            }
        }
    }
}

function hover(place) {
    if (document.getElementById('stopMove').style.display != 'flex' && document.getElementById('second').style.display != 'flex' && document.getElementById('nextTile').children.length > 1) {
        let canHover = [];
        for (let i = 0; i < canPlace.length; i++) {
            if (canPlace[i].includes(place)) {
                canHover.push(canPlace[i]);
            }
        }
        let colours = {yellow: '#ffd044', darkGreen: '#267044', blue: '#32b6e5', lightGreen: '#7eaf39', brown: '#916445', grey: '#77717c'};
        if (canHover[0]) {
            outlineTwo(canHover[0][0], canHover[0][1]);
            document.getElementsByClassName('place')[canHover[0][0]].style.backgroundColor = colours[placingTile[0]];
            document.getElementsByClassName('place')[canHover[0][1]].style.backgroundColor = colours[placingTile[1]];
        }
    }
}

function clearPreview() {
    if (!previewPair) return;
    previewPair.forEach(i => clearSquare(i));
    previewPair = null;
}

function clearSquare(i) {
    let square = document.getElementsByClassName('place')[i];
    square.style.backgroundColor = '';
    ['top', 'bottom', 'left', 'right'].forEach(side => square.style.setProperty(`--after-border-${side}`, 'none'));
}

function pressPlace(place) {
    if (document.getElementById('stopMove').style.display == 'flex' || document.getElementById('second').style.display == 'flex') return;
    let nextTile = document.getElementById('nextTile');
    if (!myTurn || hasPlaced || nextTile.children.length < 2) return;
    let pair = canPlace.find(option => option.includes(place));
    if (pointerType !== 'mouse') {
        if (previewPair?.includes(place)) {
            pair = previewPair;
        } else {
            clearPreview();
            if (pair) {
                hover(place);
                previewPair = pair;
            }
            return;
        }
    }
    if (!pair) return;
    previewPair = null;

    let images = [...nextTile.children];
    if (flipped) images.reverse();
    let places = document.getElementsByClassName('place');
    images.forEach((img, i) => {
        img.style.transform = '';
        places[pair[i]].appendChild(img);
    });
    pair.forEach(i => clearSquare(i));
    updatePlacingTile();
    finishPlacing();
}

function outlineTwo(tile1, tile2) {
    let place1 = document.getElementsByClassName('place')[tile1];
    let place2 = document.getElementsByClassName('place')[tile2];
    let rect1 = place1.getBoundingClientRect();
    let rect2 = place2.getBoundingClientRect();
    [place1, place2].forEach(place => {
        place.style.setProperty('--after-border-top', '2px dashed #353535');
        place.style.setProperty('--after-border-bottom', '2px dashed #353535');
        place.style.setProperty('--after-border-left', '2px dashed #353535');
        place.style.setProperty('--after-border-right', '2px dashed #353535');
    });
    if (Math.abs(rect1.right - rect2.left) < 1) {
        place1.style.setProperty('--after-border-right', 'none');
        place2.style.setProperty('--after-border-left', 'none');
    }
    else if (Math.abs(rect1.left - rect2.right) < 1) {
        place1.style.setProperty('--after-border-left', 'none');
        place2.style.setProperty('--after-border-right', 'none');
    }
    else if (Math.abs(rect1.bottom - rect2.top) < 1) {
        place1.style.setProperty('--after-border-bottom', 'none');
        place2.style.setProperty('--after-border-top', 'none');
    }
    else if (Math.abs(rect1.top - rect2.bottom) < 1) {
        place1.style.setProperty('--after-border-top', 'none');
        place2.style.setProperty('--after-border-bottom', 'none');
    }

    [place1, place2].forEach(place => {
        if (Array.from(document.getElementsByClassName('place')).indexOf(place) < 5) place.style.setProperty('--after-border-top', 'none');
        if (Array.from(document.getElementsByClassName('place')).indexOf(place) >= 20) place.style.setProperty('--after-border-bottom', 'none');
        if (Array.from(document.getElementsByClassName('place')).indexOf(place) % 5 === 0) place.style.setProperty('--after-border-left', 'none');
        if (Array.from(document.getElementsByClassName('place')).indexOf(place) % 5 === 4) place.style.setProperty('--after-border-right', 'none');
    });
}