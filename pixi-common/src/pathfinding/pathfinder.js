import * as PF from 'pathfinding'

// https://github.com/qiao/PathFinding.js/
// 
// other option: https://github.com/Casper64/pathfinding-js
export default class Pathfinder {
    /**
     * 
     * @param {number} width
     * @param {number} height
     */
    constructor(width, height) {
        this.grid = new PF.Grid(width, height)
        this.finder = new PF.AStarFinder({
            diagonalMovement: 2 // 1=Always, 2=Never
        })
        this.diagonalFinder = new PF.AStarFinder({
            diagonalMovement: 1 // 1=Always, 2=Never
        })
    }

    block(row, column) {
        this.grid.setWalkableAt(column, row, false)
    }

    unblock(row, column) {
        this.grid.setWalkableAt(column, row, true)
    }

    isBlocked(row, column) {
        return !this.grid.isWalkableAt(column, row)
    }

    find(fromRow, fromCol, toRow, toCol, allowDiagonal) {
        let finder = allowDiagonal ? this.diagonalFinder : this.finder

        const path = finder.findPath(fromCol, fromRow, toCol, toRow, this.grid.clone())
        const result = []
        for(let step of path) {
            result.push({
                row: step[1],
                column: step[0]
            })
        }

        if (result.length > 0) {
            if((result[0].row === fromRow) && (result[0].column === fromCol)) {
                result.splice(0,1) // remove the first element
            }
        }
        return result
    }
}