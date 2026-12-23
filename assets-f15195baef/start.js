import('./app.js').catch(error=>{
 console.error(error)
 document.getElementById('loading').textContent='Could not load the walkthrough. Check the local server and use a WebGL 2 browser with graphics acceleration.'
})
