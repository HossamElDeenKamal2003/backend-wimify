// controllers/e-commerce/traderController.js
const TraderService = require('../../../../application/services/e-commerce/traders');
const traderService = new TraderService();
const responseHandler = require('../../../../shared/sharedResponse');
const {cache} = require('../../../../util/cache');


const createTrader = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const { storeName, email, phoneNumber, password, subdomain, plan, template } = req.body;

        if (!storeName || !email || !phoneNumber || !password) {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' 
                    ? 'اسم المتجر، البريد، رقم الهاتف وكلمة المرور مطلوبون' 
                    : 'Store name, email, phone number and password are required'
            });
        }

        const result = await traderService.createTrader(req.body, req.files);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' 
                    ? 'تم إنشاء حساب التاجر بنجاح. يرجى التحقق من OTP' 
                    : 'Trader account created successfully. Please verify OTP',
                data: result.data
            });
        } else {
            let errorMessage = lang === 'ar' ? 'حدث خطأ' : 'Something went wrong';
            
            if (result.message === 'email_exists') {
                errorMessage = lang === 'ar' ? 'البريد الإلكتروني مستخدم مسبقاً' : 'Email already exists';
            } else if (result.message === 'phone_exists') {
                errorMessage = lang === 'ar' ? 'رقم الهاتف مستخدم مسبقاً' : 'Phone number already exists';
            } else if (result.message === 'subdomain_exists') {
                errorMessage = lang === 'ar' ? 'النطاق الفرعي مستخدم مسبقاً' : 'Subdomain already exists';
            } else if (result.message.includes('_required')) {
                errorMessage = lang === 'ar' ? 'جميع المستندات المطلوبة يجب رفعها' : 'All required documents must be uploaded';
            }

            return responseHandler.badRequest(res, { message: errorMessage });
        }

    } catch (error) {
        console.error('Create trader error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

const verifyTraderOTP = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const { traderId, otp } = req.body;

        if (!traderId || !otp) {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' 
                    ? 'معرف التاجر ورمز التحقق مطلوبان' 
                    : 'Trader ID and OTP are required'
            });
        }

        const result = await traderService.verifyOTP(traderId, otp);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' 
                    ? 'تم التحقق بنجاح' 
                    : 'Verified successfully',
                data: result.data
            });
        } else {
            let errorMessage = lang === 'ar' ? 'فشل التحقق' : 'Verification failed';
            
            if (result.message === 'trader_not_found') {
                errorMessage = lang === 'ar' ? 'التاجر غير موجود' : 'Trader not found';
            } else if (result.message === 'already_verified') {
                errorMessage = lang === 'ar' ? 'الحساب مفعل بالفعل' : 'Account already verified';
            } else if (result.message === 'invalid_otp') {
                errorMessage = lang === 'ar' ? 'رمز التحقق غير صحيح' : 'Invalid OTP';
            }

            return responseHandler.badRequest(res, { message: errorMessage });
        }

    } catch (error) {
        console.error('Verify OTP error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

const resendTraderOTP = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const { email } = req.body;

        if (!email) {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' 
                    ? 'البريد الإلكتروني مطلوب' 
                    : 'Email is required'
            });
        }

        const result = await traderService.resendOTP(email);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' 
                    ? 'تم إعادة إرسال رمز التحقق' 
                    : 'OTP resent successfully',
                data: result.data
            });
        } else {
            let errorMessage = lang === 'ar' ? 'فشل إعادة الإرسال' : 'Failed to resend';
            
            if (result.message === 'trader_not_found') {
                errorMessage = lang === 'ar' ? 'التاجر غير موجود' : 'Trader not found';
            } else if (result.message === 'already_verified') {
                errorMessage = lang === 'ar' ? 'الحساب مفعل بالفعل' : 'Account already verified';
            }

            return responseHandler.badRequest(res, { message: errorMessage });
        }

    } catch (error) {
        console.error('Resend OTP error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

const verifyTrader = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const { traderId } = req.params;

        if (!traderId) {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' 
                    ? 'معرف التاجر مطلوب' 
                    : 'Trader ID is required'
            });
        }

        const result = await traderService.verifyTrader(traderId);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' 
                    ? 'تم تفعيل التاجر بنجاح' 
                    : 'Trader verified successfully',
                data: result.data
            });
        } else {
            let errorMessage = lang === 'ar' ? 'فشل التفعيل' : 'Verification failed';
            
            if (result.message === 'trader_not_found') {
                errorMessage = lang === 'ar' ? 'التاجر غير موجود' : 'Trader not found';
            } else if (result.message === 'already_verified') {
                errorMessage = lang === 'ar' ? 'التاجر مفعل بالفعل' : 'Trader already verified';
            } else if (result.message === 'incomplete_documents') {
                errorMessage = lang === 'ar' ? 'المستندات غير مكتملة' : 'Incomplete documents';
            }

            return responseHandler.badRequest(res, { message: errorMessage });
        }

    } catch (error) {
        console.error('Verify trader error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

const loginTrader = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const { email, phoneNumber, storeName, password } = req.body;

        if ((!email && !phoneNumber && !storeName) || !password) {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' 
                    ? 'البريد/رقم الهاتف/اسم المتجر وكلمة المرور مطلوبون' 
                    : 'Email/Phone/Store name and password are required'
            });
        }

        const result = await traderService.login(req.body);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Login successful',
                data: result.data
            });
        } else {
            let errorMessage = lang === 'ar' ? 'فشل تسجيل الدخول' : 'Login failed';
            
            if (result.message === 'trader_not_found') {
                errorMessage = lang === 'ar' ? 'التاجر غير موجود' : 'Trader not found';
            } else if (result.message === 'invalid_password') {
                errorMessage = lang === 'ar' ? 'كلمة المرور غير صحيحة' : 'Invalid password';
            } else if (result.message === 'account_not_verified') {
                return responseHandler.badRequest(res, {
                    message: lang === 'ar' 
                        ? 'الحساب غير مفعل. يرجى التحقق من OTP' 
                        : 'Account not verified. Please verify OTP',
                    data: result.data
                });
            }

            return responseHandler.badRequest(res, { message: errorMessage });
        }

    } catch (error) {
        console.error('Login trader error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

const getTraderProfile = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const traderId = req.user.id;
        
        const cacheKey = `trader:profile:${traderId}:${lang || 'en'}`;
        
        const cachedData = await cache.get(cacheKey);
        
        if (cachedData) {
            console.log(`✨ Profile fetched from cache for trader: ${traderId}`);
            return responseHandler.success(res, {
                message: lang === 'ar' ? 'تم جلب البيانات بنجاح' : 'Profile fetched successfully ',
                data: JSON.parse(cachedData)
            });
        }
        
        console.log(`🔄 Fetching profile from database for trader: ${traderId}`);
        const result = await traderService.getTraderProfile(traderId);

        if (result.success) {
            await cache.setex(cacheKey, 3600, JSON.stringify(result.data));
            
            return responseHandler.success(res, {
                message: lang === 'ar' ? 'تم جلب البيانات بنجاح' : 'Profile fetched successfully',
                data: result.data
            });
        } else {
            return responseHandler.notFound(res, {
                message: lang === 'ar' ? 'التاجر غير موجود' : 'Trader not found'
            });
        }

    } catch (error) {
        console.error('❌ Get profile error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};


const updateTrader = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const traderId = req.user.id;
        const result = await traderService.updateTrader(traderId, req.body, req.files);

        if (result.success) {
             const cacheKeyEn = `trader:profile:${traderId}:en`;
            const cacheKeyAr = `trader:profile:${traderId}:ar`;
            await cache.del(cacheKeyEn);
            await cache.del(cacheKeyAr);
            return responseHandler.success(res, {
                message: lang === 'ar' ? 'تم التحديث بنجاح' : 'Updated successfully',
                data: result.data
            });
        } else {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' ? 'حدث خطأ' : 'Something went wrong'
            });
        }

    } catch (error) {
        console.error('Update trader error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

// رفع مستندات إضافية
const uploadDocuments = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const traderId = req.user.id;
        const result = await traderService.updateTrader(traderId, {}, req.files);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' ? 'تم رفع المستندات بنجاح' : 'Documents uploaded successfully',
                data: result.data
            });
        } else {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' ? 'حدث خطأ' : 'Something went wrong'
            });
        }

    } catch (error) {
        console.error('Upload documents error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

// التحقق من المستندات (للأدمن)
const verifyTraderDocuments = async (req, res) => {
    const lang = req.headers.lang;
    
    try {
        const { traderId } = req.params;
        const { documentType, verified } = req.body;

        if (!traderId || !documentType || verified === undefined) {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' 
                    ? 'جميع الحقول مطلوبة' 
                    : 'All fields are required'
            });
        }

        const result = await traderService.verifyDocuments(traderId, documentType, verified);

        if (result.success) {
            return responseHandler.success(res, {
                message: lang === 'ar' ? 'تم التحقق من المستندات' : 'Documents verified',
                data: result.data
            });
        } else {
            return responseHandler.badRequest(res, {
                message: lang === 'ar' ? 'حدث خطأ' : 'Something went wrong'
            });
        }

    } catch (error) {
        console.error('Verify documents error:', error);
        return responseHandler.serverError(res, {
            message: lang === 'ar' ? 'خطأ في السيرفر' : 'Server error'
        });
    }
};

module.exports = {
    createTrader,
    verifyTraderOTP,
    resendTraderOTP,
    verifyTrader,
    loginTrader,
    getTraderProfile,
    updateTrader,
    uploadDocuments,
    verifyTraderDocuments
};