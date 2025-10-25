import Calc from '../calc'

export default class DioramaFeature {
    /**
     * @param {PIXI.Sprite} sprite
     * @param {import('../../@types').DioramaPoint} location
     * @param {import('../../@types').DioramaCollisionConfig} collision
     */
    constructor(sprite, location, collision) {
        this.sprite = sprite
        this.location = location

        if (collision) {
            this.collision = {
                from: {
                    x: (this.location.x + collision.from.x),
                    y: (this.location.y + collision.from.y)
                },
                to: {
                    x: (this.location.x + collision.to.x),
                    y: (this.location.y + collision.to.y)
                }
            }
    
            this.minCollideDistance = (sprite.minCollideDistance) ? sprite.minCollideDistance : sprite.width
            const fromDistance = Math.abs(collision.from.x)
            const toDistance = Math.abs(collision.to.x)
    
            if (this.minCollideDistance < fromDistance) {
                this.minCollideDistance = fromDistance
            }
            if (this.minCollideDistance < toDistance) {
                this.minCollideDistance = toDistance
            }
        }
    }

    /**
     * @param {DioramaPoint} from
     * @param {DioramaPoint} to
     * @returns boolean
     */
    limitDestination(from, to) {
        const dist = Calc.distance(to, this.location)
        if (dist > this.minCollideDistance) {
            return false // too far to collide
        }

        const collideFrom = this.collision.from
        const collideTo = this.collision.to

        let limitX = null
        let limitY = null

        if ((from.x < to.x) && 
            (from.x <= collideFrom.x) &&
            (to.x > collideFrom.x)) { // moving right
            limitX = collideFrom.x
        } else if (
            (from.x > to.x) && 
            (from.x >= collideTo.x) && 
            (to.x < collideTo.x)) { // moving left
            limitX = collideTo.x
        }
        
        if ((from.y < to.y) && 
            (from.y <= collideFrom.y) && 
            (to.y > collideFrom.y)) { // moving up
            limitY = collideFrom.y
        } else if (
            (from.y > to.y) && 
            (from.y >= collideTo.y) && 
            (to.y < collideTo.y)) { // moving down
            limitY = collideTo.y
        }

        if (limitX && limitY) {
            to.x = limitX
            to.y = limitY
            return true
        } else if (
            limitX &&
            (from.y >= collideFrom.y) && 
            (from.y <= collideTo.y)) {
            // limit
            to.x = limitX
            // avoid left/right bumping
            if (from.y === collideTo.y) {
                to.y += 1
            } else if (from.y === collideFrom.y) {
                to.y -= 1
            }
            return true
        } else if (
            limitY && 
            (from.x >= collideFrom.x) && 
            (from.x <= collideTo.x)) {
            // limit
            to.y = limitY
            // avoid up/down bumping
            if (from.x === collideTo.x) {
                to.x += 1
            } else if (from.x === collideFrom.x) {
                to.x -= 1
            }
            return true
        }

        return false
    }
}