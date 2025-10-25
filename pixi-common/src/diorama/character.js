import DioramaPiece from './piece'

/**
 * @typedef {import('../../@types').DioramaGridLocation} DioramaGridLocation
 */
export default class DioramaCharacter extends DioramaPiece {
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

        this.destination = {
            x: this.location.x,
            y: this.location.y
        }

        this.path = []
        this.canMoveDiagonally = true
    }

    moveTo(location) {
        this.path = []
        this.destination.x = location.x
        this.destination.y = location.y
    }

    /**
     * @param {[import('./feature').default]} features 
     */
    update(features) { // eslint-disable-line no-unused-vars
        if (!this.isMoving) {
            return null
        }

        const isAttacking = (this.state === DioramaPiece.STATE.ATTACK) // TODO fragile?
        
        if ((this.location.x !== this.destination.x) || (this.location.y !== this.destination.y)) {
            const to = this._step(isAttacking)
            this.handler.moved(this.location, to)
            this.location = to
            return this.location
        } else if(this.path.length > 0) {
            const step = this.path.splice(0,1)[0]
            this.destination.x = step.x
            this.destination.y = step.y
        
            this.updateState(this.state) // TODO fragile? It's only needed to update the sprite direction

            const to = this._step(isAttacking)
            this.handler.moved(this.location, to)
            this.location = to
            return this.location
        } else {
            console.error('DioramaCharacter.update() moving but no path or destination')
            return null
        }
    }

    /**
     * @param {[DioramaGridLocation]} path 
     */
    setPath(path) {
        this.path = path
    }

    stop(returnToIdle = true) {
        this.destination.x = this.location.x
        this.destination.y = this.location.y
        this.path = []
        super.stop(returnToIdle)
    }

    /**
     * @param {DioramaPoint} from 
     * @param {boolean} forAttack
     */
    _step(forAttack = false) {
        const from = this.location
        const to = this.destination

        const step = { x: from.x, y: from.y}
        
        // TODO - this is messy. Should destination maybe get its speed from the piece?
        const pixelsPerStep = (forAttack) ? (this.movement.pixelsPerStep * this.movement.attackSpeedMultiplier) : this.movement.pixelsPerStep

        if(to.x > from.x) {
            step.x += pixelsPerStep
            if (step.x > to.x) {
                step.x = to.x
            }
        } else if (to.x < from.x) {
            step.x -= pixelsPerStep
            if (step.x < to.x) {
                step.x = to.x
            }
        }

        if(to.y > from.y) {
            step.y += pixelsPerStep
            if (step.y > to.y) {
                step.y = to.y
            }
        } else if (to.y < from.y) {
            step.y -= pixelsPerStep
            if (step.y < to.y) {
                step.y = to.y
            }
        }

        // console.log(`Character.step() distance:${distance} from ${from.x}/${from.y} to ${to.x}/${to.y} => ${step.x}/${step.y}`)

        return step
    }

    get currentMovementDirection() {
        // console.log(`Character.direction this:${this.location.x}/${this.location.y} to:${this.destination.x}/${this.destination.y}`)
        return this.directionTo(this.destination)
    }

    get isMoving() {
        if ((this.location.x !== this.destination.x) || (this.location.y !== this.destination.y)) {
            return true
        } else if (this.path.length > 0) {
            return true
        } else {
            return false
        }
    }
}