import { DioramaPieceState } from 'pixi-common'

export default class ControllerHandler {
    /**
     * @param {import('../game').default} game 
     */
    constructor(game) {
        this.game = game
        this.sendCancel = true
    }

    left(cancel) {
        this.game.player.movement.left = !cancel
        this.updateState()
    }

    right(cancel) {
        this.game.player.movement.right = !cancel
        this.updateState()
    }

    up(cancel) {
        this.game.player.movement.up = !cancel
        this.updateState()
    }

    down(cancel) {
        this.game.player.movement.down = !cancel
        this.updateState()
    }

    actionOne(cancel) { // Attack
        this.game.player.action.attack = !cancel
        this.updateState()
    }

    actionTwo(cancel) { // Block
        this.game.player.action.block = !cancel

        if (cancel && this.blockTimer) {
            // console.log('ControllerHandler ABORT BLOCK TIMER')
            this.game.engine.timer.cancel(this.blockTimer)
            this.blockTimer = null
        }

        this.updateState()     
    }

    updateState() {
        const game = this.game
        if (!game.isRunning) {
            return
        }

        const player = game.player
        if(!game.state.isAlive) {
            player.stop(false)
            return
        }

        if (player.stateIs(DioramaPieceState.HIT) || player.stateIs(DioramaPieceState.DIE)) {
            player.stop(false)
            return
        } else if (player.action.attack && player.isMoving) {
            if (game.playerUsesEnergy()) {
                player.updateState(DioramaPieceState.ATTACK)
            }
        } else if (player.action.block) {
            const absorbing = this.game.diorama.charactersWithState(DioramaPieceState.DIE)
            if (absorbing.length <= 0) {
                if (game.playerUsesEnergy()) {
                    player.stop(false)
                    player.updateState(DioramaPieceState.BLOCK)
                    this.blockTimer = game.engine.timer.onceAfter(game.state.blockDuration, () => {
                        this.blockTimer = null
                        if (player.stateIs(DioramaPieceState.BLOCK)) {
                            // console.log('ControllerHandler CANCEL BLOCK')
                            player.updateState(DioramaPieceState.IDLE)
                        }
                    })
                }
            } else {
                player.updateState(DioramaPieceState.BLOCK)
            }
        } else if (player.isMoving) {
            player.updateState(DioramaPieceState.MOVE)
        } else {
            player.updateState(DioramaPieceState.IDLE)
        }
    }
}