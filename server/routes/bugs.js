var express = require('express');
var router = express.Router();
var mongoose = require('mongoose');
const passport = require('passport');
var DB = require('../config/db');

var Bug = require('../models/bug');

function requireAuth(req, res, next){
    if(!req.isAuthenticated()){
        return res.redirect('/login');
    }
    next();
}

//get all bugs page
router.get('/', async(req, res, next) => {
    try{
        const allBugs = await Bug.find();
        res.render('bugs/all', {
            title: 'Bugs',
            allBugs: allBugs,
            username: req.user ? req.user.username:''
        });
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
});

//get add page
router.get('/add', requireAuth, async(req, res, next) => {
    try{
        res.render('bugs/add', {
            title: 'Add',
            username: req.user ? req.user.username:''
        });
    }
    catch(err){
        console.error(err);
        res.render('error', {title: 'Error', error: 'Error on server'});
    }
});

//create new database item
router.post('/add', async(req, res, next) => {
    try{
        let newBug = Bug({
            "appName": req.body.appName,
            "severity": req.body.severity,
            "title": req.body.title,
            "description": req.body.description,
            "status": req.body.status
        });

        Bug.create(newBug).then(() => {res.redirect('/bugs')});
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
});

//get edit page
router.get('/edit/:id', requireAuth, async(req, res, next) => {
    try{
        const id = req.params.id;
        const bugEdit = await Bug.findById(id);
        res.render('bugs/edit', {
            title: 'Edit',
            Bug: bugEdit,
            username: req.user ? req.user.username:''
        });
    }
    catch(err){
        console.error(err);
        next(err);
    }
})

//update edited item
router.post('/edit/:id', async(req, res, next) => {
    try{
        let id = req.params.id;
        let bugUpdated = Bug({
            "_id": id,
            "appName": req.body.appName,
            "severity": req.body.severity,
            "title": req.body.title,
            "description": req.body.description,
            "status": req.body.status
        })

        Bug.findByIdAndUpdate(id, bugUpdated).then(() => {res.redirect('/bugs')})
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
})

//delete item
router.get('/delete/:id', requireAuth, async(req, res, next) => {
    try{
        let id = req.params.id;
        Bug.deleteOne({_id:id}).then(() => {res.redirect('/bugs')});
    }
    catch(err){
        console.error(err);
        res.render('error', {
            error: 'Error on server',
            title: 'Error'
        });
    }
})

module.exports = router;