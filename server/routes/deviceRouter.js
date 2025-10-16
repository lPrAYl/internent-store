const Router = require('express')
const DeviceController = require('../controllers/deviceController')

const router = new Router()

router.post('/', DeviceController.create)
router.get('/', DeviceController.getAll)
router.get('/:id', DeviceController.getOne)
router.delete('/:id', DeviceController.deleteOne)

module.exports = router