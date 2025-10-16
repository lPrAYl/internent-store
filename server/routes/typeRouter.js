const Router = require('express')
const TypeController = require('../controllers/typeController')
const checkRoleMiddleware = require('../middleware/checkRoleMiddleware')

const router = new Router()

router.post('/', TypeController.create)
router.get('/', TypeController.getAll)

module.exports = router