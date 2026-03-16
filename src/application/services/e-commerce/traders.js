// application/services/e-commerce/traderService.js
const Traders = require('../../../domain/models/e-commerce/traders');
const { hashPassword, comparePassword, generateJWT } = require('../../../util/auth');
const { deleteFile } = require('../../../config/multer');
const path = require('path');
const crypto = require('crypto');
const cache = require('../../../util/cache');

class traderService {
    
    // توليد OTP عشوائي
    generateOTP() {
        return crypto.randomInt(100000, 999999).toString(); // 6 أرقام
    }

    // إنشاء حساب تاجر جديد
    async createTrader(data, files) {
        try {
            // التحقق من وجود التاجر
            const existingTrader = await Traders.findOne({
                $or: [
                    { email: data.email },
                    { phoneNumber: data.phoneNumber },
                    data.subdomain ? { subdomain: data.subdomain } : null
                ].filter(Boolean)
            });

            if (existingTrader) {
                // مسح الملفات لو موجودة
                if (files) {
                    Object.values(files).forEach(fileArray => {
                        if (fileArray && Array.isArray(fileArray)) {
                            fileArray.forEach(file => deleteFile(file.path));
                        }
                    });
                }
                
                let message = "trader_exists";
                if (existingTrader.email === data.email) message = "email_exists";
                if (existingTrader.phoneNumber === data.phoneNumber) message = "phone_exists";
                if (data.subdomain && existingTrader.subdomain === data.subdomain) message = "subdomain_exists";
                
                return {
                    success: false,
                    message: message
                };
            }

            // تجهيز بيانات التاجر
            const traderData = {
                storeName: data.storeName,
                email: data.email,
                phoneNumber: data.phoneNumber,
                password: await hashPassword(data.password),
                username: data.username || data.storeName,
                subdomain: data.subdomain || '',
                plan: data.plan || 'free',
                template: data.template || 1,
                otp: this.generateOTP(),
                verify: false,
                documentsVerified: {
                    iban: false,
                    commercialRegister: false,
                    taxCertificate: false,
                    taxRegistration: false
                }
            };

            // إضافة الصور والمستندات
            if (files) {
                if (files.imageOfIban && files.imageOfIban[0]) {
                    traderData.imageOfIban = `/uploads/sellers/documents/${files.imageOfIban[0].filename}`;
                }
                
                if (files.commercialRegisterImage && files.commercialRegisterImage[0]) {
                    traderData.commercialRegisterImage = `/uploads/sellers/documents/${files.commercialRegisterImage[0].filename}`;
                }
                
                if (files.taxCertificateImage && files.taxCertificateImage[0]) {
                    traderData.taxCertificateImage = `/uploads/sellers/documents/${files.taxCertificateImage[0].filename}`;
                }
                
                if (files.taxRegistrationImage && files.taxRegistrationImage[0]) {
                    traderData.taxRegistrationImage = `/uploads/sellers/documents/${files.taxRegistrationImage[0].filename}`;
                }
                
                if (files.documentingeCommerceImage && files.documentingeCommerceImage[0]) {
                    traderData.documentingeCommerceImage = `/uploads/sellers/documents/${files.documentingeCommerceImage[0].filename}`;
                }
            }

            // التحقق من وجود الصور المطلوبة
            const requiredFields = ['imageOfIban', 'commercialRegisterImage', 'taxCertificateImage', 'taxRegistrationImage'];
            for (const field of requiredFields) {
                if (!traderData[field]) {
                    if (files) {
                        Object.values(files).forEach(fileArray => {
                            if (fileArray && Array.isArray(fileArray)) {
                                fileArray.forEach(file => deleteFile(file.path));
                            }
                        });
                    }
                    
                    return {
                        success: false,
                        message: `${field}_required`
                    };
                }
            }

            const newTrader = new Traders(traderData);
            await newTrader.save();

            // محاكاة إرسال OTP (هنفترض إننا بنبعت SMS أو Email)
            console.log(`📱 OTP for trader ${newTrader.email}: ${newTrader.otp}`);

            return {
                success: true,
                data: {
                    id: newTrader._id,
                    storeName: newTrader.storeName,
                    email: newTrader.email,
                    phoneNumber: newTrader.phoneNumber,
                    subdomain: newTrader.subdomain,
                    plan: newTrader.plan,
                    status: newTrader.status,
                    approved: newTrader.approved,
                    verify: newTrader.verify,
                    message: "OTP sent to your email/phone"
                }
            };

        } catch (error) {
            console.log('Error in createTrader:', error);
            
            if (files) {
                Object.values(files).forEach(fileArray => {
                    if (fileArray && Array.isArray(fileArray)) {
                        fileArray.forEach(file => deleteFile(file.path));
                    }
                });
            }
            
            return {
                success: false,
                message: error.message
            };
        }
    }

    // التحقق من OTP
    async verifyOTP(traderId, otp) {
        try {
            const trader = await Traders.findById(traderId);
            
            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            if (trader.verify) {
                return {
                    success: false,
                    message: "already_verified"
                };
            }

            if (trader.otp !== otp) {
                return {
                    success: false,
                    message: "invalid_otp"
                };
            }

            // تحديث حالة التحقق
            trader.verify = true;
            trader.otp = undefined;
            await trader.save();

            // إنشاء توكن
            const token = generateJWT({
                id: trader._id,
                email: trader.email,
                storeName: trader.storeName,
                role: 'trader',
                verified: true
            });

            return {
                success: true,
                data: {
                    id: trader._id,
                    storeName: trader.storeName,
                    email: trader.email,
                    phoneNumber: trader.phoneNumber,
                    verify: trader.verify,
                    token
                }
            };

        } catch (error) {
            console.log('Error in verifyOTP:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // إعادة إرسال OTP
    async resendOTP(email) {
        try {
            const trader = await Traders.findOne({ email });
            
            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            if (trader.verify) {
                return {
                    success: false,
                    message: "already_verified"
                };
            }

            // توليد OTP جديد
            const newOTP = this.generateOTP();
            trader.otp = newOTP;
            await trader.save();

            console.log(`📱 New OTP for trader ${trader.email}: ${newOTP}`);

            return {
                success: true,
                message: "OTP resent successfully",
                data: {
                    id: trader._id,
                    email: trader.email
                }
            };

        } catch (error) {
            console.log('Error in resendOTP:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // تسجيل دخول التاجر
    async login(data) {
        try {
            const trader = await Traders.findOne({
                $or: [
                    data.email ? { email: data.email } : null,
                    data.phoneNumber ? { phoneNumber: data.phoneNumber } : null,
                    data.storeName ? { storeName: data.storeName } : null
                ].filter(Boolean)
            });

            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            const isPasswordValid = await comparePassword(data.password, trader.password);
            
            if (!isPasswordValid) {
                return {
                    success: false,
                    message: "invalid_password"
                };
            }

            if (!trader.verify) {
                return {
                    success: false,
                    message: "account_not_verified",
                    data: {
                        id: trader._id,
                        email: trader.email,
                        needsVerification: true
                    }
                };
            }

            trader.lastLogin = new Date();
            await trader.save();

            const token = generateJWT({
                id: trader._id,
                email: trader.email,
                storeName: trader.storeName,
                role: 'trader',
                verified: trader.verify
            });

            return {
                success: true,
                data: {
                    id: trader._id,
                    storeName: trader.storeName,
                    email: trader.email,
                    phoneNumber: trader.phoneNumber,
                    subdomain: trader.subdomain,
                    plan: trader.plan,
                    template: trader.template,
                    approved: trader.approved,
                    status: trader.status,
                    verify: trader.verify,
                    documentsCount: trader.documentsCount,
                    token
                }
            };

        } catch (error) {
            console.log('Error in login:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // الحصول على بيانات التاجر
    async getTraderProfile(traderId) {
        try {
            const trader = await Traders.findById(traderId).select('-password -otp');
            
            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            return {
                success: true,
                data: trader
            };

        } catch (error) {
            console.log('Error in getTraderProfile:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // تحديث بيانات التاجر
    async updateTrader(traderId, data, files) {
        try {
            const trader = await Traders.findById(traderId);
            
            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            const updatableFields = ['storeName', 'username', 'subdomain', 'template', 'plan'];
            updatableFields.forEach(field => {
                if (data[field]) {
                    trader[field] = data[field];
                }
            });

            if (files) {
                if (files.imageOfIban && files.imageOfIban[0]) {
                    if (trader.imageOfIban) {
                        const oldPath = path.join(__dirname, '../../../', trader.imageOfIban);
                        deleteFile(oldPath);
                    }
                    trader.imageOfIban = `/uploads/sellers/documents/${files.imageOfIban[0].filename}`;
                    if (trader.documentsVerified) trader.documentsVerified.iban = false;
                }
                
                if (files.commercialRegisterImage && files.commercialRegisterImage[0]) {
                    if (trader.commercialRegisterImage) {
                        const oldPath = path.join(__dirname, '../../../', trader.commercialRegisterImage);
                        deleteFile(oldPath);
                    }
                    trader.commercialRegisterImage = `/uploads/sellers/documents/${files.commercialRegisterImage[0].filename}`;
                    if (trader.documentsVerified) trader.documentsVerified.commercialRegister = false;
                }
                
                if (files.taxCertificateImage && files.taxCertificateImage[0]) {
                    if (trader.taxCertificateImage) {
                        const oldPath = path.join(__dirname, '../../../', trader.taxCertificateImage);
                        deleteFile(oldPath);
                    }
                    trader.taxCertificateImage = `/uploads/sellers/documents/${files.taxCertificateImage[0].filename}`;
                    if (trader.documentsVerified) trader.documentsVerified.taxCertificate = false;
                }
                
                if (files.taxRegistrationImage && files.taxRegistrationImage[0]) {
                    if (trader.taxRegistrationImage) {
                        const oldPath = path.join(__dirname, '../../../', trader.taxRegistrationImage);
                        deleteFile(oldPath);
                    }
                    trader.taxRegistrationImage = `/uploads/sellers/documents/${files.taxRegistrationImage[0].filename}`;
                    if (trader.documentsVerified) trader.documentsVerified.taxRegistration = false;
                }
                
                if (files.documentingeCommerceImage && files.documentingeCommerceImage[0]) {
                    if (trader.documentingeCommerceImage) {
                        const oldPath = path.join(__dirname, '../../../', trader.documentingeCommerceImage);
                        deleteFile(oldPath);
                    }
                    trader.documentingeCommerceImage = `/uploads/sellers/documents/${files.documentingeCommerceImage[0].filename}`;
                }
            }

            await trader.save();
           

            return {
                success: true,
                data: trader
            };

        } catch (error) {
            console.log('Error in updateTrader:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // التحقق من المستندات (للأدمن)
    async verifyDocuments(traderId, documentType, verified) {
        try {
            const trader = await Traders.findById(traderId);
            
            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            if (!trader.documentsVerified) {
                trader.documentsVerified = {
                    iban: false,
                    commercialRegister: false,
                    taxCertificate: false,
                    taxRegistration: false
                };
            }

            switch(documentType) {
                case 'iban':
                    trader.documentsVerified.iban = verified;
                    break;
                case 'commercialRegister':
                    trader.documentsVerified.commercialRegister = verified;
                    break;
                case 'taxCertificate':
                    trader.documentsVerified.taxCertificate = verified;
                    break;
                case 'taxRegistration':
                    trader.documentsVerified.taxRegistration = verified;
                    break;
                default:
                    return {
                        success: false,
                        message: "invalid_document_type"
                    };
            }

            if (trader.documentsVerified.iban && 
                trader.documentsVerified.commercialRegister && 
                trader.documentsVerified.taxCertificate && 
                trader.documentsVerified.taxRegistration) {
                trader.approved = true;
                trader.status = 'active';
                trader.approvedAt = new Date();
            }

            await trader.save();

            return {
                success: true,
                data: trader
            };

        } catch (error) {
            console.log('Error in verifyDocuments:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }

    // التحقق من التاجر (verify function)
    async verifyTrader(traderId) {
        try {
            const trader = await Traders.findById(traderId);
            
            if (!trader) {
                return {
                    success: false,
                    message: "trader_not_found"
                };
            }

            if (trader.verify) {
                return {
                    success: false,
                    message: "already_verified"
                };
            }

            // التحقق من اكتمال المستندات
            const hasDocuments = trader.hasCompleteDocuments();
            
            if (!hasDocuments) {
                return {
                    success: false,
                    message: "incomplete_documents"
                };
            }

            // تفعيل التاجر
            trader.verify = true;
            trader.otp = undefined;
            await trader.save();

            return {
                success: true,
                data: {
                    id: trader._id,
                    storeName: trader.storeName,
                    email: trader.email,
                    verify: trader.verify
                }
            };

        } catch (error) {
            console.log('Error in verifyTrader:', error);
            return {
                success: false,
                message: error.message
            };
        }
    }
}

module.exports = traderService;