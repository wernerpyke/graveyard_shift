import { DioramaPieceState } from 'pixi-common'
import PlayerHandler from './player-handler'
import GhostHandler from '../ai/ghost'
import WolfHandler from '../ai/wolf'
import JellyHandler from '../ai/jelly'
import StarHandler from '../ai/star'
import KiteHandler from '../ai/kite'

const ANIMATION = {
    player: {
        idle: { from: 0, to: 5, speed: 0.05 },
        move: { 
            left: { from: 6, to: 13 },
            right: { from: 14, to: 21},
            up: { from: 22, to: 29 },
            down: { from: 30, to: 37 },
            speed: 0.1
        },
        block: { from: 38, to: 41, speed: 0.2 },
        attack: { 
            left: { from: 42, to: 45 },
            right: { from: 46, to: 49 },
            up: { from: 50, to: 53 },
            down: { from: 54, to: 57 },
            speed: 0.2
        },
        damage: { from: 58, to: 61, speed: 0.3 },
        die: { from: 62, to: 71, speed: 0.1 },
        win: { from: 72, to: 78, speed: 0.5, doNotLoop: true }
    },
    ghost: {
        emerge: { from: 0, to: 7, speed: 0.2, nextState: 'idle' },
        idle: { from: 8, to: 12, speed: 0.05 },
        move: { 
            left: { from: 13, to: 17 },
            right: { from: 18, to: 22},
            up: { from: 23, to: 27},
            down: { from: 28, to: 32},
            speed: 0.1
        },
        attack: { 
            left: { from: 33, to: 35 },
            right: { from: 36, to: 38 },
            up: { from: 39, to: 41 },
            down: { from: 42, to: 44 },
            speed: 0.2
        },
        damage: { from: 45, to: 48, speed: 0.1 },
        die: { at: 45 }
    },
    wolf: {
        emerge: { from: 0, to: 5, speed: 0.2, nextState: 'idle' },
        idle: { from: 6, to: 9, speed: 0.1 },
        move: { 
            left: { from: 16, to: 19 },
            right: { from: 20, to: 23 },
            up: { from: 24, to: 27 },
            down: { from: 28, to: 31 },
            speed: 0.1
        },
        attack: { from: 10, to: 15, speed: 0.8 },
        damage: { from: 36, to: 39, speed: 0.1 },
        die: { from: 32, to: 35, speed: 0.1, doNotLoop: true }
    },
    jelly: {
        emerge: { from: 0, to: 5, speed: 0.2, nextState: 'idle' },
        idle: { from: 6, to: 9, speed: 0.05 },
        move: { 
            left: { from: 10, to: 13 },
            right: { from: 14, to: 17 },
            up: { from: 18, to: 21 },
            down: { from: 22, to: 25 },
            speed: 0.1
        },
        block: { from: 26, to: 29, speed: 0.1, doNotLoop: true },
        attack: { from: 30, to: 41, speed: 1, doNotLoop: true },
        damage: { from: 42, to: 45, speed: 0.1 },
        die: { from: 46, to: 49, speed: 1, doNotLoop: true }
    },
    kite: {
        emerge: { from: 0, to: 5, speed: 0.1, nextState: 'idle' },
        idle: { from: 6, to: 8, speed: 0.05 },
        move: { 
            left: { from: 9, to: 14 },
            right: { from: 15, to: 20 },
            up: { from: 21, to: 26 },
            down: { from: 27, to: 32 },
            speed: 0.3
        },
        attack: { 
            left: { from: 33, to: 38 },
            right: { from: 39, to: 44 },
            up: { from: 45, to: 50 },
            down: { from: 51, to: 56 },
            speed: 0.3
        },
        damage: { from: 57, to: 60, speed: 0.05 },
        die: { at: 61 }
    },
    star: {
        emerge: { from: 0, to: 5, speed: 0.2, nextState: 'idle' },
        idle: { from: 6, to: 10, speed: 0.05 },
        move: { 
            left: { from: 11, to: 15 },
            right: { from: 16, to: 20 },
            up: { from: 21, to: 24 },
            down: { from: 25, to: 28 },
            speed: 0.1
        },
        attack: {
            deferToHandler: true,
            dropBombs: { from: 29, to: 41, speed: 0.5, loopFrom: 37 },
            bashLeft: { from: 42, to: 45, speed: 0.1 },
            bashRight: { from: 46, to: 49, speed: 0.1 },
            bashUp: { from: 50, to: 53, speed: 0.1 },
            bashDown: { from: 54, to: 57, speed: 0.1 }
        },
        damage: { from: 58, to: 61, speed: 0.1 },
        die: { from: 62, to: 71, speed: 0.2, doNotLoop: true }
    }
}

const SPEED = {
    player: { move: 1, attack: 2 },
    ghost: { move: 0.5, attack: 1.2 },
    wolf: { move: 0.8, attack: 0 },
    jelly: { move: 0.3, attack: 0.3 },
    kite: { move: 0.9, attack: 1.1 },
    star: { move: 0.5, attack: 1.6 }
}

/**
 * @typedef {import('pixi-common').DioramaGridLocation} DioramaGridLocation
 * @typedef {import('../ai/ai').default} AIHandler
 */
export default class Characters {
    /**
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
    }

    /**
     * @param {DioramaGridLocation} location 
     */
    addPlayer(location) {
        const handler = new PlayerHandler(this.game)
        const sprite = this.game.engine.makeAnimatedSprite('guy', 'guy')
        const player = this.game.diorama.addPlayer(
            sprite, 
            location,
            SPEED.player,
            ANIMATION.player,
            handler)
        player.updateState(DioramaPieceState.IDLE)
        return player
    }

    /**
     * @param {DioramaGridLocation} location 
     * @returns {AIHandler}
     */
    addGhost(location) {
        const handler = new GhostHandler(this.game)
        const sprite = this.game.engine.makeAnimatedSprite('ghost', 'ghost')
        const character = this.game.diorama.addCharacter(
            sprite, 
            location,
            SPEED.ghost,
            ANIMATION.ghost,
            handler)
        character.updateState(DioramaPieceState.EMERGE)
        character.canMoveDiagonally = true
        return handler
    }

    /**
     * @param {DioramaGridLocation} location 
     * @returns {AIHandler}
     */
    addWolf(location) {
        const handler = new WolfHandler(this.game)
        const sprite = this.game.engine.makeAnimatedSprite('wolf', 'wolf')

        const character = this.game.diorama.addCharacter(
            sprite, 
            location,
            SPEED.wolf,
            ANIMATION.wolf,
            handler)
        character.updateState(DioramaPieceState.EMERGE)
        character.canMoveDiagonally = false
        
        const vertical = this.game.engine.makeAnimatedSprite('projectiles', 'beam_vertical')
        vertical.height = 500
        vertical.animationSpeed = ANIMATION.wolf.attack.speed
        character.verticalBeam = vertical

        const horizontal = this.game.engine.makeAnimatedSprite('projectiles', 'beam_horizontal')
        horizontal.width = 500
        horizontal.animationSpeed = ANIMATION.wolf.attack.speed
        character.horizontalBeam = horizontal

        return handler
    }

    /**
     * @param {DioramaGridLocation} location 
     * @returns {AIHandler}
     */
    addJelly(location) {
        const handler = new JellyHandler(this.game)
        const sprite = this.game.engine.makeAnimatedSprite('jelly', 'jelly')
        const character = this.game.diorama.addCharacter(
            sprite, 
            location,
            SPEED.jelly,
            ANIMATION.jelly,
            handler)
        character.updateState(DioramaPieceState.EMERGE)
        character.canMoveDiagonally = false
        return handler
    }

    /**
     * @param {DioramaGridLocation} location 
     * @returns {AIHandler}
     */
    addKite(location) {
        const handler = new KiteHandler(this.game)
        const sprite = this.game.engine.makeAnimatedSprite('kite', 'kite')
        const character = this.game.diorama.addCharacter(
            sprite, 
            location,
            SPEED.kite,
            ANIMATION.kite,
            handler)
        character.updateState(DioramaPieceState.EMERGE)
        character.canMoveDiagonally = true
        return handler
    }

    /**
     * @param {DioramaGridLocation} location 
     * @returns {AIHandler}
     */
    addStar(location) {
        const handler = new StarHandler(this.game)
        const sprite = this.game.engine.makeAnimatedSprite('star', 'star')
        const character = this.game.diorama.addCharacter(
            sprite, 
            location,
            SPEED.star,
            ANIMATION.star,
            handler)
        character.updateState(DioramaPieceState.EMERGE)
        character.canMoveDiagonally = true
        return handler
    }
}