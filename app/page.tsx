
import Link from "next/link";

export default function Home() {
  return (
    <main style={{
      minHeight: "100vh",
      padding: "40px 20px",
      background: "#07111f",
      color: "white"
    }}>
      <nav style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        maxWidth: 1100,
        margin: "auto"
      }}>
        <h2 style={{color:"#22c55e"}}>SMART MIND</h2>
        <div>
          <Link href="/login" style={{color:"white",marginRight:20}}>Login</Link>
          <Link href="/register" style={{color:"#22c55e"}}>Register</Link>
        </div>
      </nav>

      <section style={{
        textAlign:"center",
        padding:"100px 10px 70px"
      }}>
        <p style={{color:"#22c55e"}}>SMART MIND DAR AJA PLATFORM</p>
        <h1 style={{fontSize:"clamp(38px,7vw,68px)",fontWeight:800}}>
          M-Pesa API Integration Made Simple.
        </h1>
        <p style={{color:"#aab7c8",fontSize:18}}>
          Connect your business to Safaricom Daraja.
          Generate integration code and manage your APIs.
        </p>
        <Link href="/register" style={{
          display:"inline-block",
          background:"#22c55e",
          color:"#07111f",
          padding:"15px 30px",
          borderRadius:10,
          marginTop:25,
          fontWeight:700,
          textDecoration:"none"
        }}>
          Get Started
        </Link>
      </section>

      <section style={{
        display:"grid",
        gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",
        gap:20,
        maxWidth:1000,
        margin:"auto"
      }}>
        {[
          ["STK Push","Automate M-Pesa payment requests."],
          ["C2B","Receive customer payments."],
          ["B2C","Build business payment workflows."],
          ["B2B","Integrate business-to-business payments."]
        ].map(([title,desc])=>(
          <div key={title} style={{
            background:"#111f32",
            padding:25,
            borderRadius:15,
            border:"1px solid #26364b"
          }}>
            <h2 style={{color:"#22c55e"}}>{title}</h2>
            <p style={{color:"#aab7c8"}}>{desc}</p>
          </div>
        ))}
      </section>

      <section style={{
        textAlign:"center",
        padding:"70px 10px"
      }}>
        <h2>Choose Your Plan</h2>
        <h1 style={{color:"#22c55e"}}>KSh 100 / month</h1>
        <h1 style={{color:"#22c55e"}}>KSh 1,000 / Lifetime</h1>
        <p style={{color:"#aab7c8"}}>
          Affordable access to M-Pesa integration tools.
        </p>
      </section>
    </main>
  );
}
