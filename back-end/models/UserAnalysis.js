import mongoose from 'mongoose'
import User from './User.js'
const Schema = mongoose.Schema

const UserEvidenceLineSchema = new Schema({
    quote: { type: String},
    startIndex: {type: Number},
    endIndex: {type: Number},
    biasLabel: {type: String},
    reason: {type: String},
    colorHex: {type: String, default: '#b3d9ff'},
}, {_id: false})

const UserAnalysisSchema = new Schema({
    articleId: {type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true},
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},

    biasLabel: { type: String},
    biasScore: {type: Number},
    sentimentLabel: { type: String},
    sentimentScore: {type: Number},

    userEvidenceLines: {type: [UserEvidenceLineSchema], default: []},

    createdAt: {type: Date, default: Date.now},
    updatedAt: {type: Date, default: Date.now},
})

const UserAnalysis = mongoose.model('UserAnalysis', UserAnalysisSchema)
export default UserAnalysis