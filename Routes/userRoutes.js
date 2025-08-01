const express=require('express')
const {registerUser,authUser,allUser}=require('../controllers/userControl')
const router=express.Router();
const {protect} =require('../middlewares/authMiddleware')
// router.post('/', registerUser)
//All the routes are defined in the controller.
router.route("/").get(protect,allUser);
router.route("/").post(registerUser);
router.post('/login',authUser)

module.exports=router   