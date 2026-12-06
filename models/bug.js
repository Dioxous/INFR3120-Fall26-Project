const mongoose = require('mongoose');

let bugModel = mongoose.Schema({
    appName: String,
    severity: String,
    title: String,
    description: String,
    status: String
},
{
    Collection: 'bugs'
});

module.exports = mongoose.model('Bug', bugModel);