import { Calc, DioramaPieceState } from 'pixi-common'
import AIHandler, { AIStrategy } from './ai'
import { Idle, Roam, BashAttack } from './strategies'
import BombAttack from './star-bomb'

const V_GROUND = 1
const V_AIR = 2
const V_INCREMENT = 0.02
const V_HIT_THRESHOLD = 1.3

const FLIGHT = {
    GROUND: 'ground',
    ASCENDING: 'ascend',
    HOVERING: 'hover',
    DESCENDING: 'descend',
    MUST_ASCEND: 'must_ascend'
}

/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 * @typedef {import('../game').default} Game
 */
export default class StarHandler extends AIHandler {
    constructor(game) {
        super(game)

        this.flight = {
            state: FLIGHT.GROUND,
            v: V_GROUND,
            waitCount: 0,
            canBeHit: true
        }

        // this.debugEnabled = true
    }

    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to ) { // eslint-disable-line no-unused-vars
        // console.log(`StarHandler.stateChanged() from:${from} to:${to}`)

        if (from === DioramaPieceState.EMERGE) {
            if (Calc.randomBoolean()) {
                this.nextStrategy = AIStrategy.NEXT.MOVE
                console.log('StarHandler.stateChanged() after EMERGE => Roam')
            } else {
                this.flight.state = FLIGHT.MUST_ASCEND
                console.log('StarHandler.stateChanged() after EMERGE => Ascend')
            }
            return
        }
        
        if (to === DioramaPieceState.HIT) {
            if (this.flight.state !== FLIGHT.GROUND) {
                this._abortFlight(this.character)
            }
            /*
            TODO - this hard codes the star to only be a boss. Move this logic to PlayerHandler?
            See Level.spawnCharacters() => character.isBoss = true
            */
            if (this.game.bossTakesHit()) {
                super.doStartCharacterHit(2)
            } else {
                console.log('StarHandler.stateChanged() HIT - DIES')
                this.endStrategy()
                this.character.die()
                this.skipUpdates = 8
                this.isAlive = false
            }
        } else if (from === DioramaPieceState.HIT) {
            console.log('StarHandler.stateChanged() FORCE ASCEND AFTER HIT')
            super.doEndCharacterHit()
            this.flight.state = FLIGHT.MUST_ASCEND
            this.nextStrategy = AIStrategy.NEXT.ATTACK
        }
    }

    /**
     * @param {DioramaPoint} from
     * @param {DioramaPoint} to
     */
    moved(from, to) { // eslint-disable-line no-unused-vars
        const character = this.character
        if (character.stateIs(DioramaPieceState.DIE)) {
            super.doDeathMove(0.2, 0.1)
        } else if (character.stateIs(DioramaPieceState.ATTACK)) {
            if (this.flight.state === FLIGHT.GROUND) {
                const player = this.game.player
                if (character.collidesWith(player)) {
                    character.stop()
                    this.endStrategy()
                    if (player.canBeHit) {
                        this.game.player.registerHit()
                        this._ascend(character)
                    } else {
                        this.startStrategy(new Roam(1))
                    }
                }
            }
        }
    }

    update() {
        const character = this.character
        if (character.stateIs(DioramaPieceState.EMERGE)) {
            return true
        } else if (this.skipUpdates > 0) {
            this.skipUpdates--
            return true
        } else if(!this.isAlive) { // Important give preference to this.skipUpdates to allow for a death
            return false
        } else if (this.flight.state === FLIGHT.MUST_ASCEND) {
            console.log('STAR.update() FORCE MUST ASCEND')
            this._ascend(character)
            return true
        }

        if(this.hasStrategy) {
            this.debug = `${this.flight.state} RUN STRATEGY`
            const result = super.update()
            if(this.nextStrategy === AIStrategy.NEXT.MOVE) {
                console.log('Star.update() next ROAM')
                this.startStrategy(new Roam(1))
            }
            return result
        } else {
            if (this.nextStrategy === AIStrategy.NEXT.MOVE) {
                console.log('Star.update() start ROAM')
                this.startStrategy(new Roam(1))
                return super.update()
            }
        }

        switch(this.flight.state) {
        case FLIGHT.GROUND:
            if (Calc.randomBoolean()) {
                this._ascend(character)
            } else {
                this._startGroundStrategy()
            }
            break
        case FLIGHT.HOVERING:
            this._descend(character)
            break
        case FLIGHT.ASCENDING:
            break
        case FLIGHT.DESCENDING:
            break
        }

        if(this.hasStrategy) {
            this.debug = `${this.flight.state} START STRATEGY`
            return super.update()
        } else {
            // flight ascending/descending
            if(this.debugEnabled) {
                this.debug = `${this.flight.state} WAIT`
                this.showDebug()
            }
            return true
        }
    }

    /**
     * @param {DioramaPieceState} state 
     * @param {number} direction 
     * @param {object} config
     * @returns { { from: number, to: number, doNotLoop: boolean } }
     */
    animationFrames(state, direction, config) { // eslint-disable-line no-unused-vars
        if (this.flight.state === FLIGHT.GROUND) {
            switch(direction) {    
            case 0: // Left
                return config.bashLeft
            case 1: // Right
                return config.bashRight
            case 2: // Up
                return config.bashUp
            default: // 3=Down
                return config.bashDown
            }
        } else {
            return config.dropBombs
        }
    }

    _startGroundStrategy() {
        if(this.nextStrategy === AIStrategy.NEXT.MOVE) {
            console.log('Star._startGroundStrategy() MOVE')
            this.startStrategy(new Roam(1))
        } else {
            if (Calc.randomBoolean()) {
                console.log('Star._startGroundStrategy() RANDOM ATTACK')
                this.startStrategy(new BashAttack(AIStrategy.NEXT.MOVE))
            } else {
                console.log('Star._startGroundStrategy() RANDOM IDLE')
                this.startStrategy(new Idle(1, AIStrategy.NEXT.MOVE))
            }
        }
    }

    _startAirStrategy() {
        // console.log('Star START AIR STRATEGY')
        if(this.nextStrategy === AIStrategy.NEXT.MOVE) {
            console.log('Star._startAirStrategy() MOVE')
            this.startStrategy(new Roam(1))
        } else if (this.nextStrategy === AIStrategy.NEXT.ATTACK) {
            console.log('Star._startAirStrategy() ATTACK')
            this.startStrategy(new BombAttack(2, this))
        } else {
            console.log('Star._startAirStrategy() RANDOM')
            if (Calc.randomBoolean()) {
                this.startStrategy(new BombAttack(3, this))
            } else {
                this.startStrategy(new Roam(1))
            }
        }
    }

    _ascend(character) {
        // console.log('Star ASCEND')
        this.flight.state = FLIGHT.ASCENDING

        if(!character.stateIs(DioramaPieceState.IDLE)) {
            character.updateState(DioramaPieceState.IDLE)
        }

        this._runFlightTimer(() => {
            if (this.flight.v < V_AIR) {
                this.flight.v += V_INCREMENT
                character.sprite.anchor.set(0.5, this.flight.v)
                this.flight.canBeHit = (this.flight.v < V_HIT_THRESHOLD) ? true : false
            } else {
                this._cancelFlightTimer()
                this.flight.state = FLIGHT.HOVERING
                this._startAirStrategy()

                if(this.debugEnabled) {
                    character.sprite.tint = 0x00FF00
                }
            }
        })
    }

    _descend(character) {
        // console.log('Star DESCEND')
        this.flight.state = FLIGHT.DESCENDING

        if(!character.stateIs(DioramaPieceState.IDLE)) {
            character.updateState(DioramaPieceState.IDLE)
        }

        this._runFlightTimer(() => {
            if (this.flight.v > V_GROUND) {
                this.flight.v -= V_INCREMENT
                character.sprite.anchor.set(0.5, this.flight.v)
                this.flight.canBeHit = (this.flight.v < V_HIT_THRESHOLD) ? true : false
            } else {
                this._cancelFlightTimer()
                this.flight.state = FLIGHT.GROUND
                this._startGroundStrategy()

                if(this.debugEnabled) {
                    character.sprite.tint = 0xffffff
                }
            }
        })
    }

    _abortFlight(character) {
        // console.log('Star._abortFlight()')

        this._cancelFlightTimer()

        this.flight.v = V_GROUND
        this.flight.state = FLIGHT.GROUND
        character.sprite.anchor.set(0.5, this.flight.v)
    }

    _runFlightTimer(callback) {
        const timer = this.game.engine.timer
        if (this.flightTimerId) {
            timer.cancel(this.flightTimerId)
            this.flightTimerId = null
        }
        this.flightTimerId = timer.everyFrame(callback)
    }

    _cancelFlightTimer() {
        if (this.flightTimerId) { // cancel the ascend/descend timer
            this.game.engine.timer.cancel(this.flightTimerId)
            this.flightTimerId = null
        }
    }

    get canBeHit() {
        const state = this.character.state
        return this.flight.canBeHit && 
                (state !== DioramaPieceState.ATTACK) && 
                (state !== DioramaPieceState.BLOCK) && 
                (state !== DioramaPieceState.HIT) &&
                (state !== DioramaPieceState.DIE)
    }
}