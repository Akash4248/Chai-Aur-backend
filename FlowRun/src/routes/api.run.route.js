import {Router} from 'express'
import { apicontroller } from '../controllers/api.run.controller.js'

const router = Router()

router.route('/run').post(
    apicontroller
)

export const RunrRoute = router