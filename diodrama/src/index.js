import { log, Fonts, Engine } from 'pixi-common'
import Title from './ui/title'
import Game from './game'

const container = document.getElementById('app')
const fonts = new Fonts()
const engine = new Engine()

const SPRITESHEETS = ['title', 'hud', 'controls','diorama', 'rewards', 'features', 'projectiles', 'guy', 'ghost', 'wolf', 'jelly']
const FONTS = ['Press Start 2P', 'Bangers']

fonts.initialise(FONTS)
    .then(() => {
        engine.initialise(container, {
            font: FONTS[0],
            colorHex: 0xf6f2f6,
            size: 30
        })
        engine.load(SPRITESHEETS)
            .then(() => {
                launch()
            })
            .catch((error) => {
                log.error(error)
            })
    })
    .catch((error) => {
        log.error(error)
    })

function launch() {
    const urlParams = new URLSearchParams(window.location.search)
    let levelId = urlParams.get('level')
    if(levelId) {
        levelId = Number.parseInt(levelId)
    }

    if (levelId) {
        startGame(levelId)
    } else {
        const title = new Title(engine)
        title.display(() => {
            startGame(1)
        })
    }
}

function startGame(levelId) {
    const game = new Game(engine)
    game.load(levelId)
        .then(() => {
            // game.goDebugRewards()
            game.start()
        })
        .catch((error) => {
            log.error(error)
        })
}
