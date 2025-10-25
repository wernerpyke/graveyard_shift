import Board from './board'

export default class BoardPiece {
    /**
     * @typedef {import('../../@types').BoardLocation} BoardLocation
     * @typedef {import('../../@types').BoardZone} BoardZone
     * 
     * @param {PIXI.Sprite} sprite 
     * @param {BoardZone} movableZone
     */
    constructor(sprite, movableZone) {
        this.sprite = sprite
        this.movableZone = movableZone
    }

    /**  
     * @returns {boolean} true if the piece will move 
     */
    moveUp() {
        this._location.row -= 1
        if (this._location.row < this.movableZone.from.row) {
            this._location.row = this.movableZone.from.row
            return false
        } else {
            return true
        }
    }

    /**  
     * @returns {boolean} true if the piece will move 
     */
    moveDown() {
        this._location.row += 1
        if (this._location.row > this.movableZone.to.row) {
            this._location.row = this.movableZone.to.row
            return false
        } else {
            return true
        }
    }

    /**  
     * @returns {boolean} true if the piece will move 
     */
    moveLeft() {
        this._location.column -= 1
        if (this._location.column < this.movableZone.from.column) {
            this._location.column = this.movableZone.from.column
            return false
        } else {
            return true
        }
    }

    /**  
     * @returns {boolean} true if the piece will move 
     */
    moveRight() {
        this._location.column += 1
        if (this._location.column > this.movableZone.to.column) {
            this._location.column = this.movableZone.to.column
            return false
        } else {
            return true
        }
    }

    /**
     * @param {BoardLocation} location
     */
    set location(location) {
        if(!location) {
            this._location = null
            return
        }

        if (location.row < this.movableZone.from.row) {
            location.row = this.movableZone.from.row
        } else if (location.row > this.movableZone.to.row) {
            location.row = this.movableZone.to.row
        }

        if (location.column < this.movableZone.from.column) {
            location.column = this.movableZone.from.column
        } else if (location.column > this.movableZone.to.column) {
            location.column = this.movableZone.to.column
        }

        this._location = location
    }

    /**
     * @returns {BoardLocation}
     */
    get location() {
        return this._location
    }

    describe() {
        return JSON.stringify(Board.locationToZone(this.location))
    }
}