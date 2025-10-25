const SPRITE_DIRECTION = {
    LEFT: 0, // 'left',
    RIGHT: 1, // 'right',
    UP: 2, // 'up',
    DOWN: 3 // 'down'
}

/**
 * @typedef {import('../../@types').DioramaPieceState} DioramaPieceState
 */
export default class DioramaPiece {
    /**
     * @param {PIXI.AnimatedSprite} sprite
     * @param {import('../../@types').DioramaPoint} location
     * @param {import('../../@types').DioramaMovementConfig} movementConfig
     * @param {import('../../@types').DioramaAnimationConfig} animationConfig
     * @param {import('../../@types').DioramaCollisionConfig} collisionConfig
     * @param {import('../../@types').DioramaPieceHandler} handler
     */
    constructor(sprite, location, movementConfig, animationConfig, collisionConfig, handler) {
        this.sprite = sprite
        this.location = location

        this.movement = {
            min: movementConfig.min,
            max: movementConfig.max,

            distance: movementConfig.distance,
            attackSpeedMultiplier: movementConfig.attackSpeedMultiplier,
            stepCount: movementConfig.stepCount,
            pixelsPerStep: Math.round(movementConfig.distance / movementConfig.stepCount)
        }
        this.animation = animationConfig
        this.collision = collisionConfig
        this.handler = handler
        
        this.state = null
        this.spriteDirection = SPRITE_DIRECTION.LEFT
    }

    stop(returnToIdle = true) {
        if (returnToIdle) {
            this.updateState(DioramaPiece.STATE.IDLE)    
        }
    }

    registerHit() {
        if(!this.canBeHit) {
            console.error('DioramaPiece.registerHit() !canBeHit')
            return
        }
        this.updateState(DioramaPiece.STATE.HIT)
    }

    die() {
        // console.log('DioramaPiece.die()')
        this.stop(false)
        this.updateState(DioramaPiece.STATE.DIE)
    }

    /**
     * @param {[import('./feature').default]} features 
     */
    update(features) { // eslint-disable-line no-unused-vars
        return null
    }

    /**
     * @param {DioramaPiece.STATE} state 
     */
    updateState(state) {
        // console.log(`DioramaPiece.updateState() ${state}`)

        const direction = this.currentMovementDirection

        if (this.state === state) {
            if (direction.left && this.spriteDirection !== SPRITE_DIRECTION.LEFT) {
                this.spriteDirection = SPRITE_DIRECTION.LEFT
            } else if (direction.right && this.spriteDirection !== SPRITE_DIRECTION.RIGHT) {
                this.spriteDirection = SPRITE_DIRECTION.RIGHT
            } else if (direction.up && this.spriteDirection !== SPRITE_DIRECTION.UP) {
                this.spriteDirection = SPRITE_DIRECTION.UP
            } else if (direction.down && this.spriteDirection !== SPRITE_DIRECTION.DOWN) {
                this.spriteDirection = SPRITE_DIRECTION.DOWN
            } else {
                // console.log('DioramaPiece.updateState() nothing to do')
                // const e = new Error()
                // console.log(e.stack)
                return
            }
        } else {
            if (direction.left) {
                this.spriteDirection = SPRITE_DIRECTION.LEFT
            } else if (direction.right) {
                this.spriteDirection = SPRITE_DIRECTION.RIGHT
            } else if (direction.up) {
                this.spriteDirection = SPRITE_DIRECTION.UP
            } else if (direction.down) {
                this.spriteDirection = SPRITE_DIRECTION.DOWN
            }
        }

        if(this.sprite.onFrameChange) {
            this.sprite.stop()
            this.sprite.onFrameChange = null
        }
        
        switch (state) {
        case DioramaPiece.STATE.EMERGE:
            this.currentAnimation = this.animation.emerge
            break
        case DioramaPiece.STATE.MOVE:
            this.currentAnimation = this.animation.move
            break
        case DioramaPiece.STATE.BLOCK:
            this.currentAnimation = this.animation.block
            break
        case DioramaPiece.STATE.ATTACK:
            this.currentAnimation = this.animation.attack
            break
        case DioramaPiece.STATE.HIT:
            this.currentAnimation = this.animation.damage
            break
        case DioramaPiece.STATE.DIE:
            this.currentAnimation = this.animation.die
            break
        case DioramaPiece.STATE.WIN:
            this.currentAnimation = this.animation.win
            break
        default:
            this.currentAnimation = this.animation.idle
        }

        let speed = this.currentAnimation.speed
        if(!speed) {
            speed = 1
        } else if (speed > 1) {
            console.error(`Piece.updateState() invalid animation.speed > 1: ${JSON.stringify(this.currentAnimation)}`)
        }
        this.sprite.animationSpeed = speed

        if (this.currentAnimation.left) {
            switch(this.spriteDirection) {
            case SPRITE_DIRECTION.RIGHT:
                this.currentAnimation = this.currentAnimation.right
                break
            case SPRITE_DIRECTION.UP:
                this.currentAnimation = this.currentAnimation.up
                break
            case SPRITE_DIRECTION.DOWN:
                this.currentAnimation = this.currentAnimation.down
                break
            case SPRITE_DIRECTION.LEFT:
            default:
                this.currentAnimation = this.currentAnimation.left
            }
        }

        // this.debugFrames = false
        // if (state === DioramaPiece.STATE.ATTACK) {
        //     console.log(`Piece.updateState() ANIMATE ${state} ${JSON.stringify(this.currentAnimation)}`)
        //     this.debugFrames = true
        // }

        const sprite = this.sprite
        if(this.currentAnimation.at) {
            sprite.onFrameChange = null
            sprite.gotoAndStop(this.currentAnimation.at)
        } else if (this.currentAnimation.deferToHandler) {
            const handlerFrames = this.handler.animationFrames(state, this.spriteDirection, this.currentAnimation)

            if((!handlerFrames.from) || (!handlerFrames.to) || (!handlerFrames.speed)) {
                console.error(`Piece.updateState() invalid handlerFrames:${JSON.stringify}`)
            }

            if(!handlerFrames.loopFrom) {
                handlerFrames.loopFrom = handlerFrames.from
            }
            sprite.loopNow = false // See PIXI.js bug - https://github.com/pixijs/pixi.js/issues/6271
            sprite.animationSpeed = handlerFrames.speed
            sprite.gotoAndPlay(handlerFrames.from)
            sprite.onFrameChange = (frame) => {
                if (sprite.loopNow) {
                    sprite.gotoAndPlay(handlerFrames.loopFrom)
                    sprite.loopNow = false
                } else if (frame === handlerFrames.to) {
                    if (handlerFrames.doNotLoop) {
                        sprite.stop()
                        sprite.onFrameChange = null
                    } else {
                        sprite.loopNow = true
                    }
                }
            }
        } else {
            if(!this.currentAnimation.loopFrom) {
                this.currentAnimation.loopFrom = this.currentAnimation.from
            }
            sprite.loopNow = false // See PIXI.js bug - https://github.com/pixijs/pixi.js/issues/6271

            sprite.gotoAndPlay(this.currentAnimation.from)
            sprite.onFrameChange = (frame) => {
                // if(this.debugFrames) {
                //     console.log(`Piece.updateState() ANIMATE ${state} ${frame}`)
                // }
                if (sprite.loopNow) {
                    sprite.gotoAndPlay(this.currentAnimation.loopFrom)
                    sprite.loopNow = false
                } else if (frame === this.currentAnimation.to) {
                    if (this.currentAnimation.nextState) {
                        this.updateState(this.currentAnimation.nextState)
                    } else if (this.currentAnimation.doNotLoop) {
                        sprite.stop()
                        sprite.onFrameChange = null
                    } else { // loop animation
                        sprite.loopNow = true
                    }
                }
            }
        }
        
        if (this.state !== state) { // might only be a direction change
            this.handler.stateChanged(this.state, state)
        }
        this.state = state
    }

    /**
     * @param {DioramaPoint} from 
     */
    directionTo(to) {
        const result = {
            left: false,
            right:false,
            up:false,
            down:false
        }

        if (to.x > this.location.x) {
            result.right = true
        } else if (to.x < this.location.x) {
            result.left = true
        }

        if (to.y > this.location.y) {
            result.up = true
        } else if (to.y < this.location.y) {
            result.down = true
        }

        // If both left/right and up/down, check preference for up/down
        if((result.up || result.down) && (result.left || result.right)) {
            const xDiff = Math.abs(this.location.x - to.x)
            const yDiff = Math.abs(this.location.y - to.y)
            if (yDiff > xDiff) {
                result.left = result.right = false
            }
        }
        return result
    }

    /**
     * 
     * @param {DioramaPieceState} state 
     */
    stateIs(state) {
        return this.state === state
    }

    /**
     * @param {DioramaPiece} piece 
     * @returns {boolean}
     */
    collidesWith(piece) {
        const xD = Math.abs(this.location.x - piece.location.x)
        const yD = Math.abs(this.location.y - piece.location.y)
        return (xD <= this.collision.horizontal) && (yD <= this.collision.vertical)
    }

    get isMoving() {
        return false
    }

    get canBeHit() {
        return this.handler.canBeHit
    }

    /**
     * @returns {import('../../@types').DioramaDirection}
     */
    get currentMovementDirection() {
        console.error('DioramaPiece.currentMovementDirection() not implemented')
        return null
    }
}
DioramaPiece.STATE = {
    EMERGE: 'emerge',
    IDLE: 'idle',
    MOVE: 'move',
    BLOCK: 'block',
    ATTACK: 'attack',
    HIT: 'hit',
    DIE: 'die',
    WIN: 'win'
}