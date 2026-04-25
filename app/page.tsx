// Step 1: Create project
// npx create-next-app@latest vagbhata-ayurveda
// cd vagbhata-ayurveda
// npm install
// npm run dev

// Install fonts (Next.js built-in)

import { Playfair_Display, Poppins } from 'next/font/google';

const playfair = Playfair_Display({ subsets: ['latin'], weight: ['400','600','700'] });
const poppins = Poppins({ subsets: ['latin'], weight: ['300','400','500'] });

export default function Home() {
  return (
    <main style={{background:'#f8f6f1'}}>
      {/* HEADER */}
      <header style={{background:'#1b5e20', color:'#fff', padding:'10px 40px', display:'flex', justifyContent:'space-between'}}>
        <span>Ancient Wisdom. Modern Living.</span>
        <span>admin@vagbhataayurveda.com</span>
      </header>

      {/* NAVBAR */}
      <nav style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 40px', background:'#fff'}}>
        <h2 className={playfair.className} style={{color:'#020c03'}}>Vagbhata Ayurveda</h2>
        <div style={{display:'flex', gap:'25px'}} className={poppins.className}>
          <a href="#">Home</a>
          <a href="#about">About</a>
          <a href="#services">Services</a>
          <a href="#contact">Contact</a>
        </div>
        <button style={{background:'#2e7d32', color:'#fff', padding:'10px 18px', border:'none', borderRadius:'6px'}}>Book Consultation</button>
      </nav>

      {/* HERO SECTION */}
      <section style={{display:'flex', alignItems:'center', padding:'60px 40px', gap:'40px'}}>
        <div style={{flex:1}}>
          <p className={poppins.className} style={{color:'#2e7d32'}}>WELCOME TO</p>
          <h1 className={playfair.className} style={{fontSize:'3rem', color:'#1b5e20'}}>
            Vagbhata Ayurveda
          </h1>
          <h2 className={playfair.className} style={{fontSize:'2rem', color:'#8d6e63'}}>
            Ancient Wisdom for Modern Living
          </h2>
          <p className={poppins.className} style={{marginTop:'15px', color:'#555'}}>
            Experience natural healing, holistic wellness, and personalized care for a balanced life.
          </p>

          <div style={{marginTop:'25px', display:'flex', gap:'15px'}}>
            <button style={{background:'#2e7d32', color:'#fff', padding:'12px 20px', border:'none', borderRadius:'6px'}}>
              Explore Services
            </button>
            <button style={{border:'1px solid #2e7d32', padding:'12px 20px', borderRadius:'6px'}}>
              Learn More
            </button>
          </div>
        </div>

        <div style={{flex:1}}>
          <img
  src="/Ayurvedic-header.jpg"
  alt="Ayurveda"
  style={{width:'100%', borderRadius:'12px'}}
/>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" style={{padding:'60px 40px', textAlign:'center'}}>
        <h2 className={playfair.className} style={{fontSize:'2.5rem', color:'#1b5e20'}}>
          Healing the Root, Not Just the Symptoms
        </h2>
        <p className={poppins.className} style={{marginTop:'15px', color:'#555', maxWidth:'700px', marginInline:'auto'}}>
          At Vagbhata Ayurveda, we believe true wellness comes from balance in body, mind, and spirit.
        </p>
      </section>

      {/* SERVICES */}
      <section id="services" style={{padding:'60px 40px'}}>
        <h2 className={playfair.className} style={{textAlign:'center', fontSize:'2rem', color:'#1b5e20'}}>
          Our Services
        </h2>
        <div style={{display:'flex', gap:'20px', marginTop:'30px', justifyContent:'center'}}>
          {['Consultation','Herbal Treatment','Lifestyle Guidance'].map((s, i) => (
            <div key={i} style={{background:'#fff', padding:'20px', borderRadius:'10px', width:'250px', textAlign:'center'}}>
              <h3 className={playfair.className}>{s}</h3>
              <p className={poppins.className} style={{color:'#555'}}>Personalized Ayurvedic solutions.</p>
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" style={{padding:'60px 40px', textAlign:'center'}}>
        <h2 className={playfair.className} style={{fontSize:'2rem', color:'#1b5e20'}}>Contact Us</h2>
        <p className={poppins.className}>Email: admin@vagbhataayurveda.com</p>
      </section>

      {/* FOOTER */}
      <footer style={{background:'#1b5e20', color:'#fff', padding:'20px', textAlign:'center'}}>
        <p>© 2026 Vagbhata Ayurveda</p>
      </footer>
    </main>
  );
}