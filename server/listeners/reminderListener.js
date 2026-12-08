const events=require('../events/appointmentEvents')
events.on('appointment-booked',async payload=>{
 const stamp=()=>new Date().toISOString()
 try{console.log(`[REMINDER] start ${stamp()} ${payload.appointmentNo}`);await new Promise(resolve=>setTimeout(resolve,2000));console.log(`[REMINDER] done ${stamp()} ${payload.appointmentNo}`)}
 catch(error){console.error('[REMINDER] listener error:',error.message)}
})
