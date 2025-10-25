import Calc from '../calc'

export default class DioramaCamera {
    /**
     * @typedef {import('../../@types').DioramaPoint} DioramaPoint
     * 
     * @param {import('./diorama').default} diorama 
     */
    constructor(diorama) {
        this.diorama = diorama
        this.viewport = diorama.viewport

        this.widthOffset = diorama.surface.position.x + (this.viewport.worldWidth - diorama.surface.width) / 2
    }

    locateToFullZoom(location, zoomScale, layerPositions) {
        this.cameraY = this.viewport.center.y
        this.minimumZoomScale = this.diorama.fullFitScale
        this.surfaceHeight = this.diorama.surface.height

        this.location = { 
            x: location.x, 
            y: location.y, 
            zoomScale: zoomScale 
        }
        this.destination = {
            x: location.x,
            y: location.y,
            zoomScale: zoomScale
        }

        this.zoomLevels = []
        for(let position of layerPositions) {
            this.zoomLevels.push({
                y: position.y,
                scale: position.zoomScale
            })
        }

        // console.log(`DioramaCamera.locateTo() ${JSON.stringify(this.zoomLevels)}`)
    }

    /**
     * @param {import('../../@types').DioramaMovementConfig} config 
     */
    setMovementConfig(config) {
        // camera will not move unless tracking piece moves 1.9+ of its own distance
        this.minMoveDistance = Math.round(config.distance * 1.9) 

        const stepCount = Math.round(config.stepCount * 1.2)
        this.movement = {
            distance: config.distance,
            stepCount: stepCount, // camera will take 1.x times longer to complete moves
            pixelsPerStep: Math.round(config.distance / stepCount), // round pixels only
            zoomIncrement: 0.01 // so, from 1 to 2 will take 100 frames
        }
        this.hasArrivedCallback = null
    }

    moveTo(to, callback = null) {
        this.destination.x = to.x
        this.destination.y = to.y
        this.destination.zoomScale = this.calcZoom(to)
        this.hasArrivedCallback = callback
    }

    /**
     * @param {DioramaPoint} to 
     */
    updateMovement(to) {
        if (to) {
            if (!this.isMoving) {
                if (Calc.distance(this.location, to) < this.minMoveDistance) {
                    // console.log('Camera.updateMovement() TOO CLOSE')
                    return
                }
            }
            this.destination.x = to.x
            this.destination.y = to.y
            this.destination.zoomScale = this.calcZoom(to)

            // console.log(`DioramaCamera.updateMovement() to:${to.x}/${to.y}`)
        }

        this.location = this.step()

        if (this.viewport.scale.x !== this.location.zoomScale) {
            this.viewport.setZoom(this.location.zoomScale, true)
        }

        const cameraX = this.location.x + this.widthOffset
        if (cameraX !== this.viewport.center.x) {
            this.viewport.moveCenter({ x: cameraX, y: this.cameraY})
        }

        // if (!this.isMoving) {
        //     console.log(`CAMERA ARRIVED x:${this.location.x}`)
        // }

        if (!this.isMoving && this.hasArrivedCallback) {
            this.hasArrivedCallback()
            this.hasArrivedCallback = null
        }
    }

    step() {
        const from = this.location
        const to = this.destination
        const step = { x: from.x, y: from.y, zoomScale: from.zoomScale }
        
        const distance = this.movement.pixelsPerStep

        if(to.x > from.x) {
            step.x += distance
            if (step.x > to.x) {
                step.x = to.x
            }
        } else if (to.x < from.x) {
            step.x -= distance
            if (step.x < to.x) {
                step.x = to.x
            }
        }

        if(to.y > from.y) {
            step.y += distance
            if (step.y > to.y) {
                step.y = to.y
            }
        } else if (to.y < from.y) {
            step.y -= distance
            if (step.y < to.y) {
                step.y = to.y
            }
        }

        if (to.zoomScale && from.zoomScale) {
            if (to.zoomScale < from.zoomScale) {
                step.zoomScale = from.zoomScale - this.movement.zoomIncrement
                if (step.zoomScale < to.zoomScale) {
                    step.zoomScale = to.zoomScale
                }
            } else if (to.zoomScale > from.zoomScale) {
                step.zoomScale = from.zoomScale + this.movement.zoomIncrement
                if (step.zoomScale > to.zoomScale) {
                    step.zoomScale = to.zoomScale
                }
            }
        }
        return step
    }

    calcZoom(to) {
        const y = to.y
        if(!y) {
            console.error('DioramaCamera.calcZoom() HUH? to.y is NULL')
            return this.location.zoomScale
        }

        for(let level of this.zoomLevels) {
            if (y < level.y) {
                return level.scale
            }
        }

        console.error('DioramaCamera.calcZoom() HUH? to.y not in layers')
        return this.location.zoomScale
    }

    get isMoving() {
        return (this.location.x !== this.destination.x) || (this.location.y !== this.destination.y)
    }
}