'use strict'

const gulp = require('gulp')
const concat = require('gulp-concat')
const uglify = require('gulp-uglify')
const jshint = require('gulp-jshint')
const gutil = require('gulp-util')
const inject = require('gulp-inject')
const del = require('del')
const randomstring = require('randomstring')
const templateCache = require('gulp-angular-templatecache')

// JAVASCRIPT
var js_libs = [
  './panel/libs/js/jquery-3.1.1.min.js',
  './panel/libs/js/lodash.min.js',
  './panel/libs/js/moment.min.js',
  './panel/libs/js/socket.io.min.js',
  './panel/libs/js/angular.min.js',
  './panel/libs/js/angular-animate.min.js',
  './panel/libs/js/angular-duration-format.js',
  './panel/libs/js/angular-google-maps.js',
  './panel/libs/js/angular-moment.min.js',
  './panel/libs/js/angular-route.min.js',
  './panel/libs/js/angular-simple-logger.js',
  './panel/libs/js/angular-socket.min.js',
  './panel/libs/js/angular-toastr.tpls.min.js',
  './panel/libs/js/angular-touch.min.js',
  './panel/libs/js/angular-ui-router.min.js',
  './panel/libs/js/http-auth-interceptor.min.js',
  './panel/libs/js/ui-bootstrap-2.5.0.min.js',
  './panel/libs/js/ui-bootstrap-tpls-2.5.0.min.js',
  './panel/libs/js/angular-loading-bar.min.js'
]

var app_js = [
  './panel/init.js',
  './panel/login.js',
  './panel/app.js',
  './panel/routes.js',
  './panel/controllers/**/*.js',
  './panel/directives/**/*.js',
  './panel/services/**/*.js',
  './panel/filters/**/*.js'
]

var copy_files = [
  './panel/index.html'
]

// CSS
var css_libs = [
  './panel/libs/css/bootstrap.min.css',
  './panel/libs/css/angular-toastr.min.css',
  './panel/libs/css/angular-loading-bar.min.css'
]

var app_css = [
  './panel/css/**/*.css'
]

// CLEAN
function clean() {
  return del(['./dist'])
}

// LINT
function lint() {
  var stream = gulp.src(app_js)

  if (process.env.NODE_ENV !== 'production') {
    stream = stream
      .pipe(jshint())
      .pipe(jshint.reporter('default'))
  }

  return stream
}

// JAVASCRIPT BUILD
function jsBuild() {
  var filename = 'application-' + randomstring.generate() + '.js'

  var stream = gulp.src(js_libs.concat(app_js))
    .pipe(concat(filename))

  if (process.env.NODE_ENV === 'production') {
    stream = stream
      .pipe(uglify())
      .on('error', function(err) {
        gutil.log(gutil.colors.red('[Error]'), err.toString())
      })
  }

  return stream.pipe(gulp.dest('./dist/js'))
}

// CSS BUILD
function cssBuild() {
  var filename = 'application-' + randomstring.generate() + '.css'

  return gulp.src(css_libs.concat(app_css))
    .pipe(concat(filename))
    .pipe(gulp.dest('./dist/css'))
}

// COPY FILES
function copy() {
  return gulp.src(copy_files)
    .pipe(gulp.dest('./dist'))
}

// ANGULAR TEMPLATES
function templates() {
  return gulp.src('./panel/views/**/*.html')
    .pipe(templateCache({
      filename: 'templates-' + randomstring.generate() + '.js',
      module: 'templates',
      standalone: true,
      transformUrl: function(url) {
        return url.replace(/^\/+/, '')
      }
    }))
    .pipe(gulp.dest('./dist/js'))
}

// INJECT
function injectFiles() {
  var target = gulp.src('./dist/index.html')
  var sources = gulp.src([
    './dist/**/*.js',
    './dist/**/*.css'
  ], {
    read: false
  })

  return target
    .pipe(inject(sources, {
      ignorePath: 'dist'
    }))
    .pipe(gulp.dest('./dist'))
}

// BUILD
const build = gulp.series(
  clean,
  gulp.parallel(
    lint,
    jsBuild,
    cssBuild,
    templates,
    copy
  ),
  injectFiles
)

// WATCH
function watchFiles() {
  gulp.watch([
    'panel/**/*',
    '!dist/**/*'
  ], build)
}

// GULP TASKS
gulp.task('clean', clean)
gulp.task('lint', lint)
gulp.task('js:build', gulp.series(clean, lint, jsBuild))
gulp.task('css:build', cssBuild)
gulp.task('copy', copy)
gulp.task('templates', templates)
gulp.task('inject', injectFiles)
gulp.task('watch', watchFiles)
gulp.task('default', build)