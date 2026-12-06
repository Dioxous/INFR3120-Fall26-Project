var express = require('express');
var router = express.Router();
var mongoose = require('mongoose');
const passport = require('passport');
var DB = require('../config/db');

var Bug = require('../models/bug');
var User = require('../models/user');

//get login page
router.get('/login', (req, res, next) => {
    if(!req.user){
        res.render('auth/login', {
            title: 'Login',
            message: req.flash('loginMessage'),
            username: req.user ? req.user.username:''
        })
    }
    else{
        return res.redirect('/');
    }
});

//authenticating and logging in user
router.post('/login', (req, res, next) => {
    passport.authenticate('local', (err, user, info) => {
        if(err){
            return next(err);
        }
        if(!user){
            req.flash('loginMessage', 'AuthenticationError');
            return res.redirect('/login');
        }
        req.login(user, (err) => {
            if(err){
            return next(err);
            }
            return res.redirect('/bugs');
        })
    })(req, res, next)
})

//get register page
router.get('/register', (req, res, next) => {
    if(!req.user){
        res.render('auth/register', {
            title: 'Register',
            message: req.flash('registerMessage'),
            username: req.user ? req.user.username:''
        })
    }
    else{
        return res.redirect('/');
    }
});

//register user
router.post('/register', async(req, res, next) => {
    try{
        let newUser = new User({
        username: req.body.username,
        //password: req.body.password,
        email: req.body.email
        })
        await User.register(newUser, req.body.password);
        req.flash('registerMessage', 'Registration Successful');
        return res.redirect('/bugs');
    }
    catch(err){
        console.log('Error inserting new user: ', err);
        if(err.name == 'UserExistsError'){
            req.flash('registerMessage', 'User already exists');
        }
        else{
            req.flash('registerMessage', 'Registration Error');
        }
        return res.redirect('/register')
    }
})

//logout user
router.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if(err){
            return next(err);
        }
    })
    res.redirect('/bugs');
})

//read all database items and render home page
router.get('/', async(req, res, next) => {
    try{
        const allBugs = await Bug.find();
        res.render('index', {
            title: 'Home',
            allBugs: allBugs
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

module.exports = router;
