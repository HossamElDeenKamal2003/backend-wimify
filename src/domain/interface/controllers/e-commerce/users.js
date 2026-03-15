const globalUsers = require('../../../../application/services/e-commerce/globalusers');
const users = new globalUsers;
const { generateJWT } = require('../../../../util/auth');

const responseHandler = require('../../././../../shared/sharedResponse');
const createUser = async (req, res) => {
    const data = req.body;
    const lang = req.headers.lang;
    if (!data.username || !data.phoneNumber || !data.password || !data.email) {
        if (lang === 'ar') {
            return responseHandler.badRequest(res, { message: "كل الحقول مطلوبة" });
        } else {
            return responseHandler.badRequest(res, { message: "All fields are required" });
        }
    }

    const result = await users.createUser(data); 

    if (result.success) {
        if (lang === 'ar') {
            return responseHandler.success(res, { 
                message: 'تم انشاء اليوزر بنجاح',
                data: result.data 
            });
        } else {
            return responseHandler.success(res, { 
                message: 'User created successfully',
                data: result.data
            });
        }
    } else {
        if (lang === 'ar') {
            return responseHandler.badRequest(res, { 
                message: result.message === 'user_exists' ? 'المستخدم موجود من قبل' : 'حدث خطأ أثناء الإنشاء'
            });
        } else {
            return responseHandler.badRequest(res, { 
                message: result.message === 'user_exists' ? 'User already exists' : 'Error creating user'
            });
        }
    }
};

const login = async (req, res) => {
    const data = req.body;
    const lang = req.headers.lang;

    // validation
    if (!data.phoneNumber || !data.password) {
        if (lang === 'ar') {
            return responseHandler.badRequest(res, { message: "رقم الهاتف وكلمة المرور مطلوبان" });
        } else {
            return responseHandler.badRequest(res, { message: "Phone number and password are required" });
        }
    }

    const result = await users.login(data);

    if (result.success) {
        if (lang === 'ar') {
            return responseHandler.success(res, { 
                message: 'تم تسجيل الدخول بنجاح',
                data: result.data 
            });
        } else {
            return responseHandler.success(res, { 
                message: 'Login successful',
                data: result.data 
            });
        }
    } else {
        // handling different error messages
        let errorMessage = 'Login failed';
        if (result.message === 'user_not_found') {
            errorMessage = lang === 'ar' ? 'المستخدم غير موجود' : 'User not found';
        } else if (result.message === 'invalid_password') {
            errorMessage = lang === 'ar' ? 'كلمة المرور غير صحيحة' : 'Invalid password';
        }

        return responseHandler.badRequest(res, { message: errorMessage });
    }
}

const verifyUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const { otp } = req.body;
        const lang = req.headers.lang;

        console.log('userId : ', userId);
        console.log('otp : ', otp);

        // التحقق من وجود OTP
        if (!otp) {
            return responseHandler.badRequest(res, { 
                message: lang === 'ar' ? 'الرجاء إدخال رمز التحقق' : 'OTP is required' 
            });
        }

        const result = await users.verifyUser(userId, otp);

        if (!result.success) {
            if (lang === 'ar') {
                // تحديد رسالة الخطأ المناسبة
                if (result.message === 'otp' || result.message === 'invalid_otp') {
                    return responseHandler.badRequest(res, { message: "رمز التحقق غير صحيح" });
                } else if (result.message === 'user_not_found') {
                    return responseHandler.badRequest(res, { message: "المستخدم غير موجود" });
                } else {
                    return responseHandler.badRequest(res, { message: "حدث خطأ أثناء التحقق" });
                }
            } else {
                if (result.message === 'otp' || result.message === 'invalid_otp') {
                    return responseHandler.badRequest(res, { message: "Invalid OTP" });
                } else if (result.message === 'user_not_found') {
                    return responseHandler.badRequest(res, { message: "User not found" });
                } else {
                    return responseHandler.badRequest(res, { message: "Verification failed" });
                }
            }
        }

        // نجاح التحقق
        if (lang === 'ar') {
            return responseHandler.success(res, { 
                message: 'تم التحقق بنجاح',
                data: result.data 
            });
        } else {
            return responseHandler.success(res, { 
                message: 'Verified successfully',
                data: result.data 
            });
        }

    } catch (error) {
        console.error('Verify user error:', error);
        return responseHandler.serverError(res, { 
            message: req.headers.lang === 'ar' ? 'حدث خطأ في السيرفر' : 'Server error' 
        });
    }
};
module.exports = {
    createUser,
    login,
    verifyUser
}