'use strict';

var sequelize = require('../config/sequelize');
var q = require('q');
var Sequelize = require('sequelize');
var Op = Sequelize.Op;

var Bot = require('../models/bot');
var Message = require('../models/message');
var CallLog = require('../models/call_log');
var Command = require('../models/command');
var Contact = require('../models/contact');
var Permission = require('../models/permission');

module.exports = {
  up: async function(queryInterface, Sequelize) {
    var bots = await Bot.findAll();

    if (!bots || bots.length === 0) {
      return;
    }

    var ids = bots.map(function(bot) {
      return bot.id;
    });

    console.log('bot ids:', ids);

    await Promise.all([
      Message.destroy({
        where: {
          uid: {
            [Op.notIn]: ids
          }
        }
      }),
      CallLog.destroy({
        where: {
          uid: {
            [Op.notIn]: ids
          }
        }
      }),
      Command.destroy({
        where: {
          uid: {
            [Op.notIn]: ids
          }
        }
      }),
      Contact.destroy({
        where: {
          uid: {
            [Op.notIn]: ids
          }
        }
      }),
      Permission.destroy({
        where: {
          uid: {
            [Op.notIn]: ids
          }
        }
      })
    ]);
  },

  down: async function(queryInterface, Sequelize) {
    // This data cleanup cannot be automatically reversed.
  }
};