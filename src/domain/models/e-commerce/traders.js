// domain/models/e-commerce/traders.js
const mongoose = require('mongoose');

const tradersSchema = new mongoose.Schema({
    storeName: {
        type: String,
        required: true,
    },
    iban: {
        type: String,
    },
    imageOfIban: {
        type: String,
        required: true
    },
    commercialRegisterImage: {
        type: String,
        required: true
    },
    taxCertificateImage: {
        type: String,
        required: true
    },
    taxRegistrationImage: {
        type: String,
        required: true
    },
    documentingeCommerceImage: {
        type: String,
        default: ''
    },
    password: {
        type: String,
        required: true,
    },
    username: {
        type: String
    },
    phoneNumber: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    subdomain: {
        type: String,
        default: '',
        unique: true,
        sparse: true
    },
    template: {
        type: Number,
        default: 1
    },
    otp: {
        type: String,
        default: '',
    },
    verify: {
        type: Boolean,
        default: false
    },
    plan: {
        type: String,
        enum: ['free', 'basic', 'premium', 'enterprise'],
        default: 'free'
    },
    approved: {
        type: Boolean,
        default: false
    },
    documentsVerified: {
        iban: { type: Boolean, default: false },
        commercialRegister: { type: Boolean, default: false },
        taxCertificate: { type: Boolean, default: false },
        taxRegistration: { type: Boolean, default: false }
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'suspended', 'rejected'],
        default: 'pending'
    },
    approvedAt: Date,
    lastLogin: Date

}, { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtuals
tradersSchema.virtual('documentsCount').get(function() {
    let count = 0;
    if (this.imageOfIban) count++;
    if (this.commercialRegisterImage) count++;
    if (this.taxCertificateImage) count++;
    if (this.taxRegistrationImage) count++;
    if (this.documentingeCommerceImage) count++;
    return count;
});

// ✅ middleware واحد فقط مع async/await
tradersSchema.pre('save', async function() {
    // مش محتاج next خالص!
    console.log('Pre-save middleware running for trader:', this.email);
    
    // لو التاجر اتعملت له موافقة وملوش تاريخ موافقة
    if (this.approved && !this.approvedAt) {
        this.approvedAt = new Date();
        this.status = 'active';
    }
    
    // لو لسه مش موافق
    if (!this.approved) {
        this.status = 'pending';
    }
    
    // لو في أى عمليات async تقدر تعملها هنا
    // مثلاً: await something()
    
    console.log('Pre-save middleware completed');
    // من غير next() ولا return
});

// ✅ middleware تاني لو محتاج - بس بلاش
// tradersSchema.pre('save', function() {
//     كود تاني
// });

// Methods
tradersSchema.methods.hasCompleteDocuments = function() {
    return !!(this.imageOfIban && 
              this.commercialRegisterImage && 
              this.taxCertificateImage && 
              this.taxRegistrationImage);
};

// Indexes للبحث
tradersSchema.index({ status: 1 });
tradersSchema.index({ approved: 1 });
tradersSchema.index({ createdAt: -1 });

// التأكد إن الموديل مش مسجل قبل كده
const Traders = mongoose.models.traders || mongoose.model('traders', tradersSchema);

module.exports = Traders;