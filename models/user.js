let mongoose = require('mongoose');
let passportLocalMongoose = require('passport-local-mongoose').default;
const { MissingPasswordError } = require('passport-local-mongoose/dist/lib/errors');

let userModel = mongoose.Schema({
    username: {
        type: String,
        default: '',
        trim: true,
        required: 'Username is required'
    },
   /* password: {
        type: String,
        default: '',
        trim: true,
        required: 'Password is required'
    },*/
    email: {
        type: String,
        default: '',
        trim: true,
        required: 'Email is required'
    },
    created: {
        type: Date,
        default: Date.now
    },
    updated: {
        type: Date,
        default: Date.now
    }
},
{
    Collection: 'users'
})

let options = ({MissingPasswordError: 'Wrong/Missing Password'});
userModel.plugin(passportLocalMongoose, options);

module.exports = mongoose.model('User', userModel);