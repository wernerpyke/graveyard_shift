import { DioramaPieceState } from 'pixi-common'

/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 * 
 */
export default class AIHandler {
    /**
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
        this.character = null
        this.isAlive = true
        this.skipUpdates = 0

        /**
         * @type {AIStrategy}
         */
        this.strategy = null

        /**
         * @type {AIStrategy.NEXT}
         */
        this.nextStrategy = null

        this.debug = null
        this.debugEnabled = false
    }

    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to ) { // eslint-disable-line no-unused-vars
        
    }

    /**
     * @param {DioramaPoint} from
     * @param {DioramaPoint} to
     */
    moved(from, to) { // eslint-disable-line no-unused-vars

    }

    update() {
        if(!this.strategy) {
            return false
        }

        this.nextStrategy = this.strategy.update(this.game, this.character)
        if (this.debugEnabled) {
            this.showDebug()
        }

        switch(this.nextStrategy) {
        case AIStrategy.NEXT.ANY:
            // console.log('updateStrategy() next:ANY')
            this.endStrategy()
            break
        case AIStrategy.NEXT.ATTACK:
            // console.log('updateStrategy() next:ATTACK')
            this.endStrategy()
            break
        case AIStrategy.NEXT.MOVE:
            // console.log('updateStrategy() next:MOVE')
            this.endStrategy()
            break
        case AIStrategy.NEXT.DEFEND:
            // console.log('updateStrategy() next:DEFEND')
            this.endStrategy()
            break
        case AIStrategy.NEXT.CONTINUE:
            break
        default:
            console.error(`AIHandler.updateStrategy() invalid strategy ${this.strategy.constructor.name} result:${this.nextStrategy}`)
            break
        }

        return true
    }

    /**
     * 
     * @param {AIStrategy.TYPE} type 
     */
    currentStrategyIs(type) {
        if (this.strategy) {
            // console.log(`currentStrategyIs() ${this.strategy.constructor.name} ${this.strategy.type}?=${type}`)
            return (this.strategy.type === type)
        }
        return false
    }

    /**
     * @param {AIStrategy} to 
     */
    startStrategy(to) {
        if (this.strategy) {
            this.strategy.abort(this.game, this.character)
        }
        this.strategy = to
        this.nextStrategy = null
    }

    endStrategy() {
        if (this.strategy) {
            this.strategy.abort(this.game, this.character)
        }
        this.strategy = null
    }

    /**
     * @param {DioramaCharacter} piece
     */
    set piece(piece) {
        this.character = piece
    }

    /**
     * @returns {DioramaCharacter}
     */
    get piece() {
        return this.character
    }

    get canBeHit() {
        return (this.character.state !== DioramaPieceState.BLOCK) && 
                (this.character.state !== DioramaPieceState.HIT) &&
                (this.character.state !== DioramaPieceState.DIE)
    }

    get hasStrategy() {
        return this.strategy !== null
    }

    doAttackHitsPlayer() {
        // console.error('WolfHandler.attackDidHitPlayer()')
        const player = this.game.player
        if (player.canBeHit) {
            player.registerHit()
            return true
        } else {
            return false
        }
    }

    /**
     * @param {number} skipUpdateCount 
     */
    doStartCharacterHit(skipUpdateCount = 8) {
        this.endStrategy()
        this.character.stop(false)
        this.skipUpdates = skipUpdateCount

        this.damageHalo = this.game.engine.makeAnimatedSprite('diorama', 'character_damage_halo')
        this.damageHalo.anchor.set(0.5, 1)
        this.damageHalo.y = (this.character.sprite.height / 2) * -1
        this.damageHalo.animationSpeed = 0.3
        this.damageHalo.gotoAndPlay(0)
        this.character.sprite.addChild(this.damageHalo)
    }

    doEndCharacterHit() {
        if (this.damageHalo) {
            this.character.sprite.removeChild(this.damageHalo)
            this.damageHalo = null
        }
    }

    doStartDeath() {
        // console.log('AIHandler.doCharacterDies()')
        this.endStrategy()
        this.game.diorama.characterMoveTo(this.character, this.game.player.location)
    }

    doEndDeath() {
        // console.log('AIHandler.doAbortCharacterDeath()')
        if (this.damageHalo) {
            this.character.sprite.removeChild(this.damageHalo)
            // this.game.diorama.removeFeature(this.damageHalo)
            this.damageHalo = null
        }

        this.character.sprite.alpha = 1
        this.isAlive = true
    }

    /**
     * @param {number} fadeToAlpha 
     * @param {number} finalAlpha 
     */
    doDeathMove(fadeToAlpha = 0.2, finalAlpha = 0.1) {
        if(!this.isAlive) {
            return
        }

        const character = this.character
        const player = this.game.player

        // console.log(`AIHandler.doAnimateCharacterDeath() canAbsorb:${player.action.block}`)

        if (player.action.block) { // move towards the player
            if (character.collidesWith(player)) { // absorbed
                // console.log('AIHandler.doAnimateCharacterDeath() COLLIDE')
                character.sprite.alpha = finalAlpha
                this.isAlive = false
            } else {
                // console.log('AIHandler.doAnimateCharacterDeath() MOVE')
                this.game.diorama.characterMoveTo(character, this.game.player.location)
                if(character.sprite.alpha > fadeToAlpha) { // fade out
                    character.sprite.alpha -= 0.01
                }
            }
        } else {
            character.stop()
            character.sprite.alpha = 1
            this.isAlive = true
        }
    }

    showDebug() {
        const handerMessage = (this.debug) ? this.debug : ''

        let strategy = ''
        let type = (this.strategy) ? this.strategy.type : null
        switch (type) {
        case AIStrategy.TYPE.ATTACK:
            strategy = 'ATTACK'
            break
        case AIStrategy.TYPE.DEFEND:
            strategy = 'DEFEND'
            break
        case AIStrategy.TYPE.MOVE:
            strategy = 'MOVE'
            break
        case AIStrategy.TYPE.WAIT:
            strategy = 'WAIT'
            break
        }

        const strategyMessage = (this.strategy && this.strategy.debug) ? `${this.strategy.constructor.name} ${this.strategy.debug}` : ''
        let nextMessage = ''
        switch(this.nextStrategy) {
        case AIStrategy.NEXT.ANY:
            nextMessage = 'ANY'
            break
        case AIStrategy.NEXT.ATTACK:
            nextMessage = 'ATTACK'
            break
        case AIStrategy.NEXT.MOVE:
            nextMessage = 'MOVE'
            break
        case AIStrategy.NEXT.DEFEND:
            nextMessage = 'DEFEND'
            break
        case AIStrategy.NEXT.CONTINUE:
        default:
            nextMessage = 'CONTINUE'
            break
        }

        let message = `handler:${handerMessage}<br/>strategy:${strategy} ${strategyMessage}<br/>next:${nextMessage}`

        let p = document.getElementById('errorText')
        if (!p) {
            const app = document.getElementById('app')
            p = document.createElement('p')
            p.id = 'errorText'
            p.innerHTML = message
            p.onclick = () => { app.removeChild(p) }
            app.appendChild(p)
        } else {
            p.innerHTML = message
        }
    }
}
export class AIStrategy { // eslint-disable-line no-unused-vars
    /**
     * 
     * @param {AIStrategy.TYPE} type 
     */
    constructor(type) {
        /**
         * @type {AIStrategy.TYPE}
         */
        this.type = type

        this.debug = null
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} piece 
     */
    update(game, piece) { // eslint-disable-line no-unused-vars

    }

    abort() {

    }
}
AIStrategy.TYPE = {
    WAIT: 'WAIT',
    MOVE: 'MOVE',
    ATTACK: 'ATTACK',
    DEFEND: 'DEFEND'
}
AIStrategy.NEXT = {
    ANY: 'any',
    CONTINUE: 'continue',
    WAIT: 'wait',
    MOVE: 'move',
    ATTACK: 'attack',
    DEFEND: 'defend'
}