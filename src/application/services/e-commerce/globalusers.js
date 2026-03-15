const globalusers = require('../../../domain/models/e-commerce/normalUsers');
const response = require('../../../shared/sharedResponse');
const { hashPassword, comparePassword, generateJWT } = require('../../../util/auth');
class users {
    async createUser(data) {
        try {
            const existingUser = await globalusers.findOne({
                $or: [
                    { email: data.email },
                    { phoneNumber: data.phoneNumber }
                ]
            });

            if (existingUser) {
                return {
                    success: false,
                    message: "user_exists"
                };
            }

            const newUser = new globalusers({
                email: data.email,
                phoneNumber: data.phoneNumber,
                username: data.username,
                password: await hashPassword(data.password)
            });
            
            await newUser.save();
            
            return {
                success: true,
                data: {
                    id: newUser._id,
                    username: newUser.username,
                    email: newUser.email,
                    phoneNumber: newUser.phoneNumber
                }
            };
            
        } catch (error) {
            console.log(error);
            return {
                success: false,
                message: error.message
            };
        }
    }

     async login(data){
        try{
            const user = await globalusers.findOne({ phoneNumber: data.phoneNumber });
            if(!user){
                return {
                    success: false,
                    message: "user_not_found" 
                }
            }
            const isPasswordValid = await comparePassword(data.password, user.password);
            
            if(!isPasswordValid){
                return {
                    success: false,
                    message: "invalid_password"
                }
            }
            const tokenPayload = {
                id: user._id,
                role: "e-commerce-user",
                phoneNumber: user.phoneNumber,
                username: user.username,
                email: user.email
            };
            
            const token = generateJWT(tokenPayload);

            return {
                success: true,
                data: {
                    token,
                    user: {
                        id: user._id,
                        username: user.username,
                        phoneNumber: user.phoneNumber,
                        email: user.email
                    }
                }
            }

        }catch(error){
            console.log(error);
            return {
                success: false,
                message: error.message
            }
        }
    }
    
    async verifyUser(userId, otp){
        try{
            const user = await globalusers.findOne({ _id: userId });
            if(user.otp !== otp){
                return{
                    success: false,
                    message: "otp"
                }
            }
            user.verify = true;
            await user.save();
            return {
                success: true,
                message: "verified"
            }
        }catch(error){
            console.log(error);
            return {
                success: false,
                message: error.message
            }
        }
    }
}

module.exports = users;