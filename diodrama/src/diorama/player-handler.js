import { DioramaPieceState, Calc } from 'pixi-common'

const DEBUG_TARGET_HIT = false
const PIXELS_PER_TICK = 8 // relates to speed setting in characters.js
const SPRITE_WIDTH_HEIGHT = 60

/**
 * @implements {import('pixi-common').DioramaPieceHandler}
 * 
 * @typedef {import('pixi-common').DioramaPlayer} DioramaPlayer
 */
export default class PlayerHandler {
    /**
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game

        this.attackDistance = game.state.attackDistance
        this.pixelsPerTick = PIXELS_PER_TICK
        this.attackTicks = Math.round((this.attackDistance - (SPRITE_WIDTH_HEIGHT / 2)) / PIXELS_PER_TICK)

        this.remainingAttackTicks = 0
        this.remainingAttackDistance = 0
        this.attackTargets = null
    }

    /**
     * @param {DioramaPlayer} player
     */
    set piece(player) {
        this.player = player
    }

    get canBeHit() {
        /*
            NOTE: (this.state !== DioramaPieceState.ATTACK)
            allows the player to skip through Wolf beams
        */
        return (this.player.state !== DioramaPieceState.ATTACK) && 
                (this.player.state !== DioramaPieceState.BLOCK) && 
                (this.player.state !== DioramaPieceState.HIT) &&
                (this.player.state !== DioramaPieceState.DIE)
    }

    /**
     * @param {DioramaPieceState} from
     * @param {DioramaPieceState} to
     */
    stateChanged(from, to) { // eslint-disable-line no-unused-vars
        // console.log(`PlayerHandler.stateChanged() from:${from} to:${to}`)
        
        if (from === 'win') {
            const e = new Error()
            console.error(e.stack)
        }

        if (to === DioramaPieceState.ATTACK) {
            // console.log('ATTACK START')
            this.remainingAttackTicks = this.attackTicks
            this.remainingAttackDistance = this.attackDistance
            this.attackTargets = null
        } else if (from === DioramaPieceState.ATTACK) {
            if (DEBUG_TARGET_HIT && this.attackTargets) {
                for(let piece of this.attackTargets) { piece.sprite.tint = 0xffffff }
            }
            this.attackTargets = null
        } else if (to === DioramaPieceState.BLOCK) {
            const stunned = this.game.diorama.charactersWithState(DioramaPieceState.HIT)
            if (stunned.length > 0) {
                for(let character of stunned) {
                    character.die()
                }
            }
        } else if (to === DioramaPieceState.HIT) {
            // console.log('PlayerHandler.stateChanged() HIT')
            if (this.game.playerTakesHit()) {
                this.game.engine.timer.onceAfter(700, () => {
                    this.player.updateState(DioramaPieceState.IDLE)
                })
            }
        } else if (to === DioramaPieceState.DIE) {
            this.game.levelComplete(false)
        } else if (to === DioramaPieceState.WIN) {
            this._ascendToWin()
        }
    }

    /**
     * @param {DioramaPoint} from
     * @param {DioramaPoint} to
     */
    moved(from, to) { // eslint-disable-line no-unused-vars
        const player = this.player
        if (player.action.attack && (this.remainingAttackTicks > 0)) {
            this.remainingAttackTicks--
            this.remainingAttackDistance -= this.pixelsPerTick
            if (this.remainingAttackTicks <= 0) {
                // console.log('ATTACK FINISHED')
                player.action.attack = false
                if (player.isMoving) {
                    player.updateState(DioramaPieceState.MOVE)
                } else {
                    player.updateState(DioramaPieceState.IDLE)
                }

                this.remainingAttackTicks = 0
            } else if (this.attackTargets || this._acquireTarget()) {
                for(let target of this.attackTargets) {
                    if(player.collidesWith(target)) {
                        if (DEBUG_TARGET_HIT) { target.sprite.tint = 0x00ff00 }
                        if (target.canBeHit) {
                            target.registerHit()
                        }
                        player.stop()
                        break
                    }
                }
                
                // console.log(`PlayerHandler.moved() ATTACK ${distance.pixels}`)
            }
        }
    }

    _acquireTarget() {
        const diorama = this.game.diorama
        const from = this.player.location

        const withinRange = diorama.charactersWithinDistance(from, this.remainingAttackDistance)
        if (DEBUG_TARGET_HIT) {
            for (let piece of withinRange) { piece.sprite.tint = 0x0000ff }
        }

        if (withinRange.length <= 0) {
            this.attackTargets = null
            return false
        } else {
            this.attackTargets = withinRange
            return true
        }
    }

    _ascendToWin() {
        const game = this.game
        const player = this.player
        const from = { x: player.location.x, y: player.location.y, v: 1, s: 1}
        const to = { x: player.location.x, y: 0, v: 3, s: 2 }

        const stepper = Calc.locationStepper(from, to, 30)
        const timerId = game.engine.timer.everyFrame(() => {
            const step = stepper.step()
            player.sprite.scale.x = player.sprite.scale.y = step.s

            game.diorama.featureMoveTo(player, step)
            player.sprite.anchor.y = step.v
            if (stepper.hasArrived) {
                game.engine.timer.cancel(timerId)
            }
        })
    }
}