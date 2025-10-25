import { Calc, DioramaPieceState } from 'pixi-common'
import { AIStrategy } from './ai'

const MIN_ROW  = 0
const MIN_COL = 0
const MAX_ROW = 11
const MAX_COL = 11

/**
 * @typedef {import('../game').default} Game
 * @typedef {import('pixi-common').DioramaCharacter} DioramaCharacter
 */

export class BashAttack extends AIStrategy {
    constructor(nextStrategy = AIStrategy.NEXT.ANY) {
        super(AIStrategy.TYPE.ATTACK)
        this.nextStrategy = nextStrategy
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        // console.log('BashAttack.update()')
        if(!character.stateIs(DioramaPieceState.ATTACK)) {
            const diorama = game.diorama
            const player = game.player
            diorama.characterMoveTo(character, player.location)

            // Very important - only set the state after the character destination has been set
            // otherwise the animation direction will be incorrect
            character.updateState(DioramaPieceState.ATTACK)
            return AIStrategy.NEXT.CONTINUE
        } else if (character.isMoving) { // piece is still moving from previous strategy
            return AIStrategy.NEXT.CONTINUE
        } else {
            // console.log(`BashAttack.update() DONE ${this.nextStrategy}`)
            return this.nextStrategy
        }
    }
}

export class Block extends AIStrategy {
    /**
     * @param {number} waitCount 
     * @param {AIStrategy.NEXT} nextStrategy
     */
    constructor(waitCount, nextStrategy) {
        super(AIStrategy.TYPE.DEFEND)
        this.waitCount = waitCount
        this.nextStrategy = nextStrategy
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if (character.isMoving) {
            character.stop()
        }
        if(!character.stateIs(DioramaPieceState.BLOCK)) {
            character.updateState(DioramaPieceState.BLOCK)
        }

        if (this.waitCount > 0) {
            this.waitCount--
            this.debug = 'IN PROGRESS'
            return AIStrategy.NEXT.CONTINUE
        } else {
            this.debug = 'DONE'
            return this.nextStrategy
        }
    }
}

export class Flee extends AIStrategy {
    constructor(allowCornerEscape) {
        super(AIStrategy.TYPE.DEFEND)
        this.allowCornerEscape = allowCornerEscape

        this.fleeInProgress = false
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if (this.fleeInProgress) {
            if (character.isMoving) {
                this.debug = 'IN PROGRESS'
                return AIStrategy.NEXT.CONTINUE
            } else {
                this.debug = 'DONE'
                this.fleeInProgress = false
                return AIStrategy.NEXT.ANY
            }
        }

        const diorama = game.diorama
        const player = game.player

        const fleeFrom = diorama.directionOf(character.location, player.location)

        diorama.locationToGrid(character.location)

        // if (this.allowCornerEscape) {
        //     console.error('AI-Flee.update() allowCornerEscape not yet implemented')
        //     return AIStrategy.NEXT.ANY
        // }

        // let debug = ''
        let fromRow = MIN_ROW
        let toRow = MAX_ROW
        if (fleeFrom.up) { // Flee DOWN
            // debug = 'DOWN'
            fromRow = MIN_ROW
            toRow = (character.location.row - 1)
        } else { // Flee UP
            // debug = 'UP'
            fromRow = (character.location.row + 1)
            toRow = MAX_ROW
        }

        let fromCol = MIN_COL
        let toCol = MAX_COL
        if (fleeFrom.left) { // Flee RIGHT
            // debug = `${debug}/RIGHT`
            fromCol = (character.location.column + 1)
            toCol = MAX_COL
        } else { // Flee LEFT
            // debug = `${debug}/LEFT`
            fromCol = MIN_COL
            toCol = (character.location.column - 1)
        }

        fromRow = limitRange(fromRow, MIN_ROW, MAX_ROW)
        toRow = limitRange(toRow, MIN_ROW, MAX_ROW)
        fromCol = limitRange(fromCol, MIN_COL, MAX_COL)
        toCol = limitRange(toCol, MIN_COL, MAX_COL)

        // console.log(`FLEE 
        //     from: ${JSON.stringify(fleeFrom)}
        //     flee: ${debug} 
        //     at   row:${piece.location.row} col:${piece.location.column}
        //     find row:${fromRow}-${toRow} col:${fromCol}-${toCol}`)

        for(let tries = 0; tries < 3; tries++) {
            const row = Calc.randomInteger(fromRow, toRow)
            const col = Calc.randomInteger(fromCol, toCol)

            if ((row !== character.location.row) && (col !== character.location.column)) {
                if(diorama.characterPathTo(character,  { row: row, column: col })) {
                    // console.log(`FLEE from:${character.location.row}/${character.location.column} to:${row}/:${col}`)
                    character.updateState(DioramaPieceState.MOVE)
                    this.fleeInProgress = true
                    this.debug = 'IN PROGRESS'
                    return AIStrategy.NEXT.CONTINUE
                }
            } else {
                this.debug = 'TRAPPED'
                if (this.allowCornerEscape) {
                    character.stop()
                    return AIStrategy.NEXT.ANY   
                }
            }
        }
        return AIStrategy.NEXT.ANY
    }
}

export class Roam extends AIStrategy {
    constructor(maxMoveCount) {
        super(AIStrategy.TYPE.MOVE)
        this.moveCount = Calc.randomInteger(1, maxMoveCount)
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character 
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if (character.isMoving) { // piece is still moving
            this.debug = `IN PROGRESS ${this.moveCount}`
            return AIStrategy.NEXT.CONTINUE
        } else {
            if (this.moveCount <= 0){
                this.debug = 'DONE'
                character.updateState(DioramaPieceState.IDLE)
                return AIStrategy.NEXT.ANY
            }
            this.moveCount--

            const row = Calc.randomInteger(0, 11)
            const column = Calc.randomInteger(0, 11)
            if (game.diorama.characterPathTo(character,  { row: row, column: column })) {
                character.updateState(DioramaPieceState.MOVE)
                this.debug = `IN PROGRESS ${this.moveCount}`
                return AIStrategy.NEXT.CONTINUE   
            } else {
                this.debug = 'BLOCKED DONE'
                character.updateState(DioramaPieceState.IDLE)
                return AIStrategy.NEXT.ANY
            }
        }
    }
}

export class Idle extends AIStrategy {
    constructor(maxWaitCount, nextStrategy = AIStrategy.NEXT.ANY) {
        super(AIStrategy.TYPE.WAIT)
        this.waitCount = Calc.randomInteger(1, maxWaitCount)
        this.nextStrategy = nextStrategy
    }

    /**
     * @param {Game} game 
     * @param {DioramaCharacter} character
     * @returns {AIStrategy.NEXT}
     */
    update(game, character) {
        if (character.isMoving) { // piece is still moving from previous strategy
            return AIStrategy.NEXT.CONTINUE
        }

        if(!character.stateIs(DioramaPieceState.IDLE)) {
            character.updateState(DioramaPieceState.IDLE)
        }

        // console.log('AI-Idle.update()')
        if (this.waitCount > 0) {
            this.waitCount--
            this.debug = 'IN PROGRESS'
            return AIStrategy.NEXT.CONTINUE
        } else {
            this.debug = 'DONE'
            return this.nextStrategy
        }
    }
}

function limitRange(of, from, to) {
    of = (of > from) ? of : from
    of = (of < to) ? of : to
    return of
}