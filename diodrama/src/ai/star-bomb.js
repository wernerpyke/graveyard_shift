import { Calc, DioramaPieceState } from 'pixi-common'
import { AIStrategy } from './ai'

/**
 * @typedef {import('./star').default} StarHandler
 * @typedef {import('../game').default} Game
 * @typedef {import('pixi-common').DioramaPoint} DioramaPoint
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 */
export default class BombAttack extends AIStrategy {
    /**
     * @param {number} attackDuration 
     * @param {StarHandler} handler 
     */
    constructor(attackDuration, handler) {
        super(AIStrategy.TYPE.ATTACK)
        
        this.duration = attackDuration
        this.handler = handler
        this.count = 0
        this.isActive = false

        this.bombs = []
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if(!character.stateIs(DioramaPieceState.ATTACK)) {
            character.updateState(DioramaPieceState.ATTACK)
            this.isActive = true
            const bombCount = Calc.randomInteger(3,5)
            // console.log(`AI-Star - BombAttack START ${bombCount}`)
            const timerId = game.engine.timer.repeatEvery(200, () => {
                if (this.bombs.length < bombCount) {
                    const from = { x: character.location.x, y: character.location.y, v: 2 }
                    const to = this.randomTarget(game.player.location)
                    this.bombs.push(new Bomb(game, this.handler, from, to))
                } else {
                    game.engine.timer.cancel(timerId)
                }
            })
            return AIStrategy.NEXT.CONTINUE
        } else if (this.isActive) {
            if (this.count < this.duration) {        
                this.count++
                // console.log('AI-Star - BombAttack IN PROGRESS')
                return AIStrategy.NEXT.CONTINUE
            } else {
                // console.log('AI-Star - BombAttack DONE')
                return AIStrategy.NEXT.ANY
            }
        } else {
            // console.log('AI-Star - BombAttack NOT ACTIVE')
            return AIStrategy.NEXT.ANY
        }
    }

    /**
     * 
     * @param {DioramaPoint} location 
     */
    randomTarget(location) {
        const target = { x: 0, y: 0, v: 1}
        const maxDistance = 300
        if (location.x > 400) {
            target.x = Calc.randomInteger((location.x - maxDistance), location.x)
        } else if (location.x < 100) {
            target.x = Calc.randomInteger(location.x, (location.x + maxDistance))
        } else {
            target.x = Calc.randomInteger((location.x - (maxDistance / 2)), (location.x + (maxDistance / 2)))
        }

        if (location.y > 400) {
            target.y = Calc.randomInteger((location.y - maxDistance), location.y)
        } else if (location.y < 100) {
            target.y = Calc.randomInteger(location.y, (location.y + maxDistance))
        } else {
            target.y = Calc.randomInteger((location.y - (maxDistance / 2)), (location.y + (maxDistance / 2)))
        }
        return target
    }
}

class Bomb {
    /**
     * @param {Game} game
     * @param {StarHandler} handler 
     * @param {DioramaPoint} fromLocation
     * @param {DioramaPoint} toLocation
     */
    constructor(game, handler, fromLocation, toLocation) {
        this.handler = handler
        this.location = { x: fromLocation.x, y: fromLocation.y, v: 6 } // Important - 6 is to get this sprite size to relate to the star's character sprite size
        const to = { x: toLocation.x, y: toLocation.y, v: 1 }

        this.sprite = game.engine.makeAnimatedSprite('star', 'star_bomb', false)
        this.feature = game.diorama.addFeature(this.sprite, this.location)

        this.sprite.anchor.y = this.location.v
        this.sprite.animationSpeed = 0.1
        this.sprite.gotoAndStop(0)

        this.stepper = Calc.locationStepper(this.location, to, 30)
        const timerId = game.engine.timer.everyFrame(() => {
            this.location = this.stepper.step()
            this.sprite.anchor.y = this.location.v
            game.diorama.featureMoveTo(this.feature, this.location)
            if (this.stepper.hasArrived) {
                game.engine.timer.cancel(timerId)
                game.engine.timer.onceAfter(200, () => {
                    this.explode(game)
                })
            }
        })
    }

    explode(game) {
        this.sprite.gotoAndPlay(0)
        this.sprite.onFrameChange = (frame) => {
            if (frame === 6) {
                this.activateWave(game, this.location)
            } else if (frame === 12) {
                this.sprite.stop()
            }
        }
    }

    activateWave(game, toLocation) {
        this.wave = game.engine.makeAnimatedSprite('projectiles', 'projectile_wave')
        const waveLocation = { x: toLocation.x, y: (toLocation.y - (this.wave.height / 2)) }
        game.diorama.addToSurface(this.wave, waveLocation)

        const player = game.player
        this.wave.gotoAndPlay(0)
        this.wave.onFrameChange = (frame) => {
            const playerDistance = Math.round(Math.hypot(player.location.x - toLocation.x, player.location.y - toLocation.y))
            const waveHitDistance = (frame + 1) * Math.round(100  / 8) // 100px radius over 8 frames
            if(playerDistance <= waveHitDistance) {
                if (this.handler.doAttackHitsPlayer()) {
                    this.removeWave(game)
                }
            }
            if (frame === 7) {
                this.removeWave(game)
            }
        }
    }

    removeWave(game) {
        this.wave.onFrameChange = null
        this.wave.stop()
        const timerId = game.engine.timer.repeatEvery(60, () => {
            this.wave.alpha -= 0.2
            this.sprite.alpha -= 0.2
            if (this.wave.alpha <= 0) {
                game.engine.timer.cancel(timerId)
                game.diorama.removeFromSurface(this.wave)
                game.diorama.removeFeature(this.feature)
            }
        })
    }
}