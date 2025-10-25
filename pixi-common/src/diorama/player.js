import DioramaPiece from './piece'

export default class DioramaPlayer extends DioramaPiece {
    /**
     * @param {PIXI.AnimatedSprite} sprite
     * @param {import('../../@types'.DioramaPoint)} location
     * @param {import('../../@types').DioramaMovementConfig} movementConfig
     * @param {import('../../@types').DioramaAnimationConfig} animationConfig
     * @param {import('../../@types').DioramaCollisionConfig} collisionConfig
     * @param {import('../../@types').DioramaPieceHandler} handler
     */
    constructor(sprite, location, movementConfig, animationConfig, collisionConfig, handler) {
        super(sprite, location, movementConfig, animationConfig, collisionConfig, handler)

        this.movement.up = false
        this.movement.down = false
        this.movement.left = false
        this.movement.right = false

        this.action = {
            attack: false,
            block: false
        }
    }

    stop(returnToIdle = true) {
        this.movement.up = false
        this.movement.down = false
        this.movement.left = false
        this.movement.right = false
        super.stop(returnToIdle)
    }

    /**
     * @param {[import('./feature').default]} features 
     */
    update(features) {
        if (!this.isMoving) {
            return null
        }

        const movement = this.movement
        const to = { x: this.location.x, y: this.location.y }
        const pixelsPerStep = (this.action.attack) ?  (this.movement.pixelsPerStep * this.movement.attackSpeedMultiplier) : this.movement.pixelsPerStep

        if (movement.up) {
            to.y += pixelsPerStep
        }

        if (movement.down) {
            to.y -= pixelsPerStep
        }

        if (movement.left) {
            to.x -= pixelsPerStep
        }

        if (movement.right) {
            to.x += pixelsPerStep
        }

        to.x = (to.x < movement.min.x) ? movement.min.x : to.x
        to.y = (to.y < movement.min.y) ? movement.min.y : to.y

        to.x = (to.x > movement.max.x) ? movement.max.x : to.x
        to.y = (to.y > movement.max.y) ? movement.max.y : to.y

        // if (features) {
        for(let feature of features) {
            if(feature.limitDestination(this.location, to)) {
                break
            }
        }
        // }

        this.handler.moved(this.location, to)
        this.location = to
        return this.location
    }

    get currentMovementDirection() {
        return this.movement
    }

    get isMoving() {
        return this.movement.up || 
            this.movement.down || 
            this.movement.left || 
            this.movement.right
    }
}