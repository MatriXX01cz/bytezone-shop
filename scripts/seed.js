require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const products = [
 {name:'Herní myš Pulse X',price:899,category:'Příslušenství',description:'Lehká herní myš s přesným optickým senzorem, šesti tlačítky a nastavitelným podsvícením. Skvělá volba pro každodenní hraní.',image:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=900',orderCount:28,featured:true},
 {name:'Mechanická klávesnice K87',price:1690,category:'Příslušenství',description:'Kompaktní mechanická klávesnice s příjemným stiskem, odolnou konstrukcí a RGB podsvícením.',image:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900',orderCount:21,featured:true},
 {name:'Bezdrátová sluchátka Nova',price:2190,category:'Audio',description:'Pohodlná bezdrátová sluchátka s čistým zvukem, mikrofonem a dlouhou výdrží baterie.',image:'https://images.unsplash.com/photo-150f9981926-8a5f8c7c8f7a?w=900',orderCount:17,featured:true},
 {name:'Full HD monitor 24”',price:3290,category:'Monitory',description:'24palcový Full HD monitor s tenkými rámečky. Vhodný na práci, studium i zábavu.',image:'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900',orderCount:12,featured:true},
 {name:'Gamepad Wireless',price:1190,category:'Ovladače',description:'Ergonomický bezdrátový ovladač s vibrační odezvou a pohodlným úchopem.',image:'https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=900',orderCount:9},
 {name:'Podložka Desk XL',price:490,category:'Příslušenství',description:'Velká textilní podložka na stůl s protiskluzovou spodní stranou a obšitými okraji.',image:'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=900',orderCount:6}
];
module.exports=products;
if(require.main===module)(async()=>{try{await mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/bytezone');await Product.deleteMany({});await Product.insertMany(products);console.log(`Vloženo ${products.length} produktů.`);}catch(e){console.error(e);}finally{await mongoose.disconnect();}})();