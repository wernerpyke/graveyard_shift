import 'regenerator-runtime/runtime' // manually load babel Promise regenerator

import log from './src/log'
import Calc from './src/calc'
import Fonts from './src/fonts'
import Engine from './src/engine'
import Board from './src/board/board'
import DioramaPiece from './src/diorama/piece'

exports.log = log 
exports.Calc = Calc
exports.Fonts = Fonts
exports.Engine = Engine
exports.BOARD_LAYERS = Board.LAYERS
exports.DioramaPieceState = {
    EMERGE: DioramaPiece.STATE.EMERGE,
    IDLE: DioramaPiece.STATE.IDLE,
    MOVE: DioramaPiece.STATE.MOVE,
    BLOCK: DioramaPiece.STATE.BLOCK,
    ATTACK: DioramaPiece.STATE.ATTACK,
    HIT: DioramaPiece.STATE.HIT,
    DIE: DioramaPiece.STATE.DIE,
    WIN: DioramaPiece.STATE.WIN
}