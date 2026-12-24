let dominos = [
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'yellow', crowns: 0}, ranking: 1},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'yellow', crowns: 0}, ranking: 2},
    {left: {colour: 'darkGreen', crowns: 0}, right: {colour: 'darkGreen', crowns: 0}, ranking: 3},
    {left: {colour: 'darkGreen', crowns: 0}, right: {colour: 'darkGreen', crowns: 0}, ranking: 4},
    {left: {colour: 'darkGreen', crowns: 0}, right: {colour: 'darkGreen', crowns: 0}, ranking: 5},
    {left: {colour: 'darkGreen', crowns: 0}, right: {colour: 'darkGreen', crowns: 0}, ranking: 6},
    {left: {colour: 'blue', crowns: 0}, right: {colour: 'blue', crowns: 0}, ranking: 7},
    {left: {colour: 'blue', crowns: 0}, right: {colour: 'blue', crowns: 0}, ranking: 8},
    {left: {colour: 'blue', crowns: 0}, right: {colour: 'blue', crowns: 0}, ranking: 9},
    {left: {colour: 'lightGreen', crowns: 0}, right: {colour: 'lightGreen', crowns: 0}, ranking: 10},
    {left: {colour: 'lightGreen', crowns: 0}, right: {colour: 'lightGreen', crowns: 0}, ranking: 11},
    {left: {colour: 'brown', crowns: 0}, right: {colour: 'brown', crowns: 0}, ranking: 12},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'darkGreen', crowns: 0}, ranking: 13},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'blue', crowns: 0}, ranking: 14},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'lightGreen', crowns: 0}, ranking: 15},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'brown', crowns: 0}, ranking: 16},
    {left: {colour: 'darkGreen', crowns: 0}, right: {colour: 'blue', crowns: 0}, ranking: 17},
    {left: {colour: 'darkGreen', crowns: 0}, right: {colour: 'lightGreen', crowns: 0}, ranking: 18},
    {left: {colour: 'yellow', crowns: 1}, right: {colour: 'darkGreen', crowns: 0}, ranking: 19},
    {left: {colour: 'yellow', crowns: 1}, right: {colour: 'blue', crowns: 0}, ranking: 20},
    {left: {colour: 'yellow', crowns: 1}, right: {colour: 'lightGreen', crowns: 0}, ranking: 21},
    {left: {colour: 'yellow', crowns: 1}, right: {colour: 'brown', crowns: 0}, ranking: 22},
    {left: {colour: 'yellow', crowns: 1}, right: {colour: 'grey', crowns: 0}, ranking: 23},
    {left: {colour: 'darkGreen', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 24},
    {left: {colour: 'darkGreen', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 25},
    {left: {colour: 'darkGreen', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 26},
    {left: {colour: 'darkGreen', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 27},
    {left: {colour: 'darkGreen', crowns: 1}, right: {colour: 'blue', crowns: 0}, ranking: 28},
    {left: {colour: 'darkGreen', crowns: 1}, right: {colour: 'lightGreen', crowns: 0}, ranking: 29},
    {left: {colour: 'blue', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 30},
    {left: {colour: 'blue', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 31},
    {left: {colour: 'blue', crowns: 1}, right: {colour: 'darkGreen', crowns: 0}, ranking: 32},
    {left: {colour: 'blue', crowns: 1}, right: {colour: 'darkGreen', crowns: 0}, ranking: 33},
    {left: {colour: 'blue', crowns: 1}, right: {colour: 'darkGreen', crowns: 0}, ranking: 34},
    {left: {colour: 'blue', crowns: 1}, right: {colour: 'darkGreen', crowns: 0}, ranking: 35},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'lightGreen', crowns: 1}, ranking: 36},
    {left: {colour: 'blue', crowns: 0}, right: {colour: 'lightGreen', crowns: 1}, ranking: 37},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'brown', crowns: 1}, ranking: 38},
    {left: {colour: 'lightGreen', crowns: 0}, right: {colour: 'brown', crowns: 1}, ranking: 39},
    {left: {colour: 'grey', crowns: 1}, right: {colour: 'yellow', crowns: 0}, ranking: 40},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'lightGreen', crowns: 2}, ranking: 41},
    {left: {colour: 'blue', crowns: 0}, right: {colour: 'lightGreen', crowns: 2}, ranking: 42},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'brown', crowns: 2}, ranking: 43},
    {left: {colour: 'lightGreen', crowns: 0}, right: {colour: 'brown', crowns: 2}, ranking: 44},
    {left: {colour: 'grey', crowns: 2}, right: {colour: 'yellow', crowns: 0}, ranking: 45},
    {left: {colour: 'brown', crowns: 0}, right: {colour: 'grey', crowns: 2}, ranking: 46},
    {left: {colour: 'brown', crowns: 0}, right: {colour: 'grey', crowns: 2}, ranking: 47},
    {left: {colour: 'yellow', crowns: 0}, right: {colour: 'grey', crowns: 3}, ranking: 48},
];

import e from "express";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    connectionStateRecovery: {maxDisconnectionDuration: 2 * 60 * 1000}
});
let time = Number(process.env.GRACE_PERIOD) || 2 * 60 * 1000;
app.use(express.static("public"));

let rooms = [];
let colours = ["#b5536a", "#ebaf32", "#5aa33f", "#298dbb"];
let storedTiles = {};

io.on("connection", socket => {
    socket.on("joiningGame", ({ host, playerName }) => {
        host = host.trim().toLowerCase();
        playerName = playerName.trim().toLowerCase();
        let room = rooms.find(room => room.host === host);

        if (!room) {
            socket.emit("tryJoin", "No host of that name found");
        } else if (room.started) {
            socket.emit("tryJoin", "This game has already started");
        } else if (room.players.some(p => p.name === playerName) || room.host === playerName) {
            socket.emit("tryJoin", "That name is already taken");
        } else if (room.players.length >= 3) {
            socket.emit("tryJoin", "This room is full");
        } else {
            room.players.push({name: playerName, id: socket.id, colour: null});
            socket.join(host);
            socket.emit("tryJoin", "none");
            io.to(host).emit("updatePlayers", [room.host, ...room.players.map(p => p.name)]);
        }
    });

    socket.on("hostingGame", hostName => {
        hostName = hostName.trim().toLowerCase();
        if (rooms.some(room => room.host === hostName)) {
            socket.emit("tryStart", false);
        } else {
            let room = {host: hostName, hostId: socket.id, players: [], started: false, currentPlayer: '', playersSelected: [], remainingDominos: [...dominos]};
            rooms.push(room);
            socket.join(hostName);
            socket.emit("tryStart", true);
            io.to(hostName).emit("updatePlayers", [hostName]);
        }
    });

    function newDominoPile(playerCount) {
        const pile = [...dominos];
        while (playerCount === 2 && pile.length > 24) {
            pile.splice(Math.floor(Math.random() * pile.length), 1);
        }
        return pile;
    }

    socket.on("startGame", host => {
        let room = rooms.find(room => room.host === host);
        if (!room || room.hostId !== socket.id || room.started) return;
        room.started = true;
        room.players.unshift({name: room.host, id: room.hostId, colour: null});
        room.remainingDominos = newDominoPile(room.players.length);
        io.to(host).emit("gameStarted");
    });

    socket.on("chooseColour", ({ host, colour }, callback) => {
        let room = rooms.find(room => room.host === host);
        if (!room || !room.started) {
            callback("Game not found");
            return;
        }

        let player = room.players.find(p => p.id === socket.id);
        if (!player || !colours.includes(colour)) {
            callback("Invalid colour selection");
            return;
        }
        if (player.colour !== null) {
            callback("You have already chosen a colour");
            return;
        }
        if (room.players.some(p => p.colour === colour)) {
            callback("That colour has already been taken");
            return;
        }
        player.colour = colour;

        callback("none");
        io.to(host).emit("updateColours", room.players);
        if (room.players.every(p => p.colour !== null)) io.to(host).emit("coloursReady", room.players);
    });

    socket.on('createRoom', (players, playerId) => {
        let roomId = players[0].id;
        let gameRoom = rooms.find(r => r.hostId === roomId);
        let player = gameRoom?.players.find(p => p.id === playerId);
        if (!player) {
            socket.emit('gameClosed');
            return;
        }

        gameRoom.joined = gameRoom.joined || new Set();
        let rejoining = gameRoom.joined.has(playerId);
        if (rejoining && playerId === gameRoom.hostId) {
            endForHostLeaving(gameRoom);
            socket.emit('hostLeft');
            return;
        }
        gameRoom.joined.add(playerId);
        socket.data.playerId = playerId;
        socket.data.rejoined = rejoining;
        socket.join(roomId);
        socket.data.gameRoomId = roomId;

        if (!gameRoom.currentPlayer) {
            let gamePlayers = gameRoom.players;
            gameRoom.currentPlayer = gamePlayers[Math.floor(Math.random() * gamePlayers.length)].name;
            for (let i = 0; i < gameRoom.players.length; i++) {
                gameRoom.playersSelected.push({[gameRoom.players[i].name]: []});
            }
        }
        socket.emit('starting', gameRoom);
        if (rejoining) socket.emit('restore', snapshot(gameRoom, player.name));
        if (gameRoom.over) socket.emit('gameOver', finalScores(gameRoom));
    });

    let numberOfCrownTiles = {yellow: [0, 0, 0, 0, 0, 1], darkGreen: [0, 0, 0, 0, 1, 1], blue: [0, 0, 0, 0, 1, 1], lightGreen: [0, 0, 0, 0, 1, 2], brown: [0, 0, 0, 0, 1, 2], grey: [0, 1, 2, 2, 2, 3]};
    socket.on('getTiles', ([roomID, set, players]) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        if (!gameRoom || socket.data.rejoined) return;
        if (!storedTiles[roomID]) storedTiles[roomID] = {};
        if (storedTiles[roomID][set]) {
            let { tiles, srcs } = storedTiles[roomID][set];
            socket.emit('giveTiles', [tiles, srcs, set]);
            return;
        }
        storedTiles[roomID][set] = drawSet(gameRoom, 4);
        io.to(roomID).emit('dominosLeft', gameRoom.remainingDominos.length);
        io.to(roomID).emit('giveTiles', [storedTiles[roomID][set].tiles, storedTiles[roomID][set].srcs, set]);
    });

    function drawSet(gameRoom, number) {
        let tiles = [];
        for (let i = 0; i < number && gameRoom.remainingDominos.length > 0; i++) {
            let index = Math.floor(Math.random() * gameRoom.remainingDominos.length);
            tiles.push(gameRoom.remainingDominos.splice(index, 1)[0]);
        }
        tiles.sort((a, b) => a.ranking - b.ranking);

        let srcs = tiles.map(tile => [imageFor(tile.left), imageFor(tile.right)]);
        return {tiles: tiles, srcs: srcs};
    }

    function imageFor({colour, crowns}) {
        let matches = numberOfCrownTiles[colour].map((n, i) => n === crowns ? i : -1).filter(i => i !== -1);
        return `Images/${colour}${matches[Math.floor(Math.random() * matches.length)]}Crowns${crowns}.png`;
    }

    socket.on('selected', ([place, roomID, player, src1, src2, ranking]) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        if (!gameRoom || gameRoom.turn || player.name.toLowerCase() !== gameRoom.currentPlayer) return;
        if (gameRoom.playersSelected.some(p => Object.values(p)[0].some(pick => pick.ranking === ranking))) return;
        gameRoom.playersSelected.find(p => player.name.toLowerCase() in p)[player.name.toLowerCase()].push({firstSrc: src1, secondSrc: src2, ranking: ranking});
        gameRoom.currentPlayer = gameRoom.players[(gameRoom.players.findIndex(p => p.name === gameRoom.currentPlayer) + 1) % gameRoom.players.length].name;
        io.to(roomID).emit('playerMoved', [place, player]);
        let picksNeeded = gameRoom.players.length == 2 ? 2 : 1;
        if (gameRoom.playersSelected.every(p => Object.values(p)[0].length >= picksNeeded)) {
            let order = gameRoom.playersSelected.flatMap(entry => {
                const [name, picks] = Object.entries(entry)[0];
                return picks.map(pick => ({player: name, ...pick}));
            }).sort((a, b) => a.ranking - b.ranking);
            gameRoom.turn = {order: order, placeSet: 0, index: 0, placed: false, picked: false, nextPicks: []};
            io.to(roomID).emit('endRound', order);
        } else {
            io.to(roomID).emit('nextPlayer', gameRoom.currentPlayer);
        }
    });

    function isTurnOf(gameRoom, playerName) {
        let turn = gameRoom?.turn;
        return turn?.order[turn.index]?.player === playerName;
    }

    function finishTurnIfDone(gameRoom) {
        let turn = gameRoom.turn;
        if (!turn.placed || !turn.picked) return;
        turn.index++;
        turn.placed = false;
        turn.picked = turn.lastRound;
        if (turn.index < turn.order.length) {
            io.to(gameRoom.hostId).emit('startTurn', turn.index);
        } else if (turn.lastRound) {
            gameRoom.turn = null;
            gameRoom.over = true;
            delete storedTiles[gameRoom.hostId];
            io.to(gameRoom.hostId).emit('gameOver', finalScores(gameRoom));
        } else {
            startNextRound(gameRoom);
        }
    }

    function startNextRound(gameRoom) {
        let roomID = gameRoom.hostId;
        let emptySet = gameRoom.turn.placeSet;
        let placeSet = 1 - emptySet;
        let current = storedTiles[roomID][placeSet];
        let next = drawSet(gameRoom, 4);
        storedTiles[roomID][emptySet] = next;
        io.to(roomID).emit('dominosLeft', gameRoom.remainingDominos.length);

        let order = gameRoom.turn.nextPicks.sort((a, b) => a.ranking - b.ranking).map(({player, slot, ranking}) => ({player, ranking, firstSrc: current.srcs[slot][0], secondSrc: current.srcs[slot][1]}));
        let lastRound = next.tiles.length === 0;
        gameRoom.turn = {order: order, placeSet: placeSet, index: 0, placed: false, picked: lastRound, lastRound: lastRound, nextPicks: []};
        io.to(roomID).emit('newRound', {set: emptySet, next: next, order: order});
    }

    socket.on('tilePlaced', ([roomID, playerName]) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        if (!isTurnOf(gameRoom, playerName) || gameRoom.turn.placed) return;
        gameRoom.turn.placed = true;
        finishTurnIfDone(gameRoom);
    });

    socket.on('pickedNext', ([roomID, playerName, slot]) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        if (!isTurnOf(gameRoom, playerName) || gameRoom.turn.picked) return;
        let tile = storedTiles[roomID]?.[1 - gameRoom.turn.placeSet]?.tiles[slot];
        if (!tile || gameRoom.turn.nextPicks.some(pick => pick.slot === slot)) return;
        gameRoom.turn.picked = true;
        gameRoom.turn.nextPicks.push({player: playerName, slot: slot, ranking: tile.ranking});
        io.to(roomID).emit('nextTilePicked', [slot, playerName]);
        finishTurnIfDone(gameRoom);
    });

    function snapshot(gameRoom, playerName) {
        let turn = gameRoom.turn;
        let picks = gameRoom.playersSelected.flatMap(entry => {
            const [name, chosen] = Object.entries(entry)[0];
            return chosen.map(pick => ({player: name, ranking: pick.ranking}));
        });
        const sets = [0, 1].map(set => {
            let {tiles, srcs} = storedTiles[gameRoom.hostId]?.[set] || {tiles: [], srcs: []};
            let owners, visible;
            if (turn && set === turn.placeSet) {
                let waiting = turn.order.slice(turn.index + 1);
                owners = tiles.map(tile => waiting.find(o => o.ranking === tile.ranking)?.player);
                visible = owners.map(Boolean);
            } else {
                owners = tiles.map((tile, slot) => turn ? turn.nextPicks.find(pick => pick.slot === slot)?.player : picks.find(pick => pick.ranking === tile.ranking)?.player);
                visible = tiles.map(() => true);
            }
            return {tiles, srcs, owners, visible};
        });
        return {sets: sets, turn: turn, currentPlayer: gameRoom.currentPlayer, kingdom: gameRoom.kingdoms?.[playerName]};
    }

    socket.on('saveKingdom', ([roomID, kingdom]) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        let player = gameRoom?.players.find(p => p.id === socket.data.playerId);
        if (!player || !Array.isArray(kingdom) || kingdom.length !== 25) return;
        gameRoom.kingdoms = gameRoom.kingdoms || {};
        gameRoom.kingdoms[player.name] = kingdom;
    });

    function scoreKingdom(kingdom = []) {
        const seen = new Set();
        let score = 0;
        for (let start = 0; start < kingdom.length; start++) {
            let colour = kingdom[start]?.colour;
            if (!colour || colour === 'castle' || seen.has(start)) continue;
            let squares = 0, crowns = 0;
            let toVisit = [start];
            seen.add(start);
            while (toVisit.length) {
                let i = toVisit.pop();
                squares++;
                crowns += kingdom[i].crowns;
                let neighbours = [i - 5, i + 5, i % 5 > 0 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1];
                for (const n of neighbours) {
                    if (kingdom[n]?.colour === colour && !seen.has(n)) {
                        seen.add(n);
                        toVisit.push(n);
                    }
                }
            }
            score += squares * crowns;
        }
        return score;
    }

    function finalScores(gameRoom) {
        return gameRoom.players.map(p => ({name: p.name, score: scoreKingdom(gameRoom.kingdoms?.[p.name])})).sort((a, b) => b.score - a.score);
    }

    function connectedTo(gameRoom) {
        return [...io.sockets.sockets.values()].filter(s => s.data.gameRoomId === gameRoom.hostId);
    }

    socket.on('playAgain', (roomID, callback) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        if (!gameRoom?.over || socket.data.playerId !== gameRoom.hostId) return;
        let here = connectedTo(gameRoom).map(s => s.data.playerId);
        let missing = gameRoom.players.filter(p => !here.includes(p.id));
        if (missing.length) {
            callback(`${missing.map(p => p.name).join(' and ')} left the game`);
            return;
        }
        Object.assign(gameRoom, {remainingDominos: newDominoPile(gameRoom.players.length), currentPlayer: '', playersSelected: [], turn: null, kingdoms: {}, joined: new Set(), over: false});
        io.to(roomID).emit('restart');
    });

    socket.on('leaveGame', (roomID, callback) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        if (gameRoom && socket.data.playerId === gameRoom.hostId) endForHostLeaving(gameRoom);
        callback();
    });

    function endForHostLeaving(gameRoom) {
        io.to(gameRoom.hostId).emit('hostLeft');
        removeRoom(gameRoom);
    }

    socket.on('hostRefreshed', oldId => {
        let lobby = rooms.find(r => r.hostId === oldId);
        if (lobby && (!lobby.started || lobby.players.some(p => p.colour === null))) {
            io.to(lobby.host).emit("hostLeft");
            removeRoom(lobby);
        }
    });

    socket.on("setPage", (page) => {
        socket.currentPage = page;
    });

    socket.on("disconnect", () => {
        setTimeout(() => {
            if (io.sockets.sockets.has(socket.id)) return;

            let lobby = rooms.find(r => r.hostId === socket.id);
            if (lobby && (!lobby.started || lobby.players.some(p => p.colour === null))) {
                io.to(lobby.host).emit("hostLeft");
                removeRoom(lobby);
                return;
            }

            let game = rooms.find(r => r.hostId === socket.data.gameRoomId);
            if (!game) return;
            const connected = connectedTo(game);
            if (connected.length === 0) {
                removeRoom(game);
            } else if (socket.data.playerId === game.hostId && !connected.some(s => s.data.playerId === game.hostId)) {
                endForHostLeaving(game);
            }
        }, time);
    });

    function removeRoom(room) {
        rooms = rooms.filter(r => r !== room);
        delete storedTiles[room.hostId];
        io.socketsLeave(room.host);
    }

    socket.on('resync', ([roomID, playerId]) => {
        let gameRoom = rooms.find(r => r.hostId === roomID);
        let player = gameRoom?.players.find(p => p.id === playerId);
        if (!player) return socket.emit('gameClosed');
        if (!gameRoom.joined?.has(playerId)) return socket.emit('restart');

        socket.data.playerId = playerId;
        socket.data.gameRoomId = roomID;
        socket.join(roomID);
        socket.emit('restore', snapshot(gameRoom, player.name));
        if (gameRoom.over) socket.emit('gameOver', finalScores(gameRoom));
    });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));