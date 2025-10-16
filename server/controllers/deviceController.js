const uuid = require('uuid')
const path = require('path')
const {Device, DeviceInfo} = require('../models/models')
const ApiError = require('../error/ApiError')
const fs = require('fs').promises

class DeviceController {
    async create(req, res, next) {
        try {
            let {name, price, brandId, typeId, info} = req.body
            const img = req.files.img
            let fileName = uuid.v4() + ".jpg"
            img.mv(path.resolve(__dirname, '..', 'static', fileName))

            const device = await Device.create({name, price, brandId, typeId, img: fileName})
            if (info) {
                info = JSON.parse(info)
                info.forEach(item => {
                    DeviceInfo.create({
                        title: item.title,
                        description: item.description,
                        deviceId: device.id
                    })
                })

            }

            return res.json(device)
        } catch (e) {
            next(ApiError.badRequest(e.message))
        }
    }

    async getAll(req, res) {
        let {brandId, typeId, limit, page} = req.query
        page = page || 1
        limit = limit || 9
        let offset = page * limit - limit
        const where = {}

        if (brandId) where.brandId = brandId
        if (typeId) where.typeId = typeId
        const devices = await Device.findAndCountAll({where, limit, offset})
        return res.json(devices)
    }

    async getOne(req, res) {
        const {id} = req.params
        const device = await Device.findOne(
            {
                where: {id: id},
                include: [{model: DeviceInfo, as: 'info'}]
            }
        )
        return res.json(device)
    }

    async deleteOne(req, res) {
        const {id} = req.params;

        if (!id || isNaN(id)) {
            return res.status(400).json({message: 'Неверный ID устройства'});
        }
        const device = await Device.findByPk(id);
        if (!device) {
            return res.status(404).json({message: 'Устройство не найдено'});
        }
        if (device.img) {
            try {
                const imagePath = path.resolve(__dirname, '..', 'static', device.img);
                await fs.unlink(imagePath);
            } catch (fileError) {
                console.log('Файл изображения не найден, продолжаем удаление...');
            }
        }

        await device.destroy();

        return res.json({
            success: true,
            message: 'Устройство успешно удалено',
            deletedId: id
        });
    }
}

module.exports = new DeviceController()