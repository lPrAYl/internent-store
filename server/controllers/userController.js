const ApiError = require('../error/ApiError')
const {User, Basket, Role} = require('../models/models')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const geneneratJwt = (id, email) => {
    return jwt.sign({id , email}, process.env.SECRET_KEY, {expiresIn: '24h'})
}

class UserController {
    async registration(req, res, next){
        const {email, password} = req.body
        if (!email || !password) {
            return next(ApiError.badRequest('Некорректный email или пароль!'))
        }
        const candidate = await User.findOne({where: {email}})
        if (candidate) {
            return next(ApiError.badRequest('Пользователь с таким email уже существует'))
        }
        const hashedPassword = await bcrypt.hash(password, 5)
        const user = await User.create({email, hashedPassword})
        const basket = await Basket.create({userId: user.id})
        const token = geneneratJwt(user.id, email)

        return res.status(200).json({token})
    }

    async login(req, res, next){
        const {email, password} = req.body
        const user = await User.findOne({where: email})
        if (!user) {
            return next(ApiError.badRequest('Пользователь не найден'))
        }
        const comparePassword = bcrypt.compareSync(password, user.password)
        if (!comparePassword) {
            return next(ApiError.badRequest('Указан не верный пароль'))
        }
        const token = geneneratJwt(user.id, email)
        return res.status(200).json({token})
    }

    async check(req, res, next){
        const token = geneneratJwt(req.user.id, req.user.email)
        return res.status(200).json({token})
    }
}

module.exports = new UserController()