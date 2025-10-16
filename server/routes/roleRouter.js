const Router = require('express')
const RoleController = require('../controllers/roleController')

const router = new Router()

router.post('/', RoleController.create)
router.get('/', RoleController.getAll)
router.delete('/:id', RoleController.delete)

module.exports = router