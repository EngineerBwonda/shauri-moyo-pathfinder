import Image from "next/image";
import Intro from "./home/component/intro";
import Carousel from "./home/component/carousel";
import Faq from "./home/component/faq";
import Event from "./home/component/event-section";
import Imagsection2 from "./home/component/image2section";
import Imagesection1 from "./home/component/image1section";
import MemberSection from "./home/component/membersection";
import TestimonialSection from "./home/component/testimonial";

export default function Home() {
  return (
    // <div>
    //   <Intro />
    //   <Carousel />
    //   <Faq />
    //   <Event />
    //   <Imagsection2 />
    //   <Imagesection1 />
    //   <MemberSection />
    //   <TestimonialSection />
    // </div>

    <>
      <Intro />
      <MemberSection />
      <Imagesection1 />
      <Event />
      <TestimonialSection />
      <Faq />
      <Imagsection2 />
    </>
  );
}

// export default function Home() {
//   return (
//     <main className="container mt-5">
//       <h1 className="text-primary">Welcome to Next.js with Bootstrap!</h1>

//       <p className="lead">Bootstrap is successfully installed.</p>

//       <button className="btn btn-primary">Get Started</button>

//       <button className="btn btn-danger ms-2">Success</button>
//     </main>
//   );
// }
// ilike it
// import Image from "next/image";
// import styles from "./page.module.css";

// export default function Home() {
//   return (
//     <div className={styles.page}>
//       <main className={styles.main}>
//         <Image
//           className={styles.logo}
//           src="/next.svg"
//           alt="Next.js logo"
//           width={100}
//           height={20}
//           priority
//         />
//         <div className={styles.intro}>
//           <h1>
//             To get started, edit the{" "}
//             <code className={styles.code}>page.js</code> file.
//           </h1>
//           <p>
//             Looking for a starting point or more instructions? Head over to{" "}
//             <a
//               href="https://vercel.com/templates?framework=next.js&utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               Templates
//             </a>{" "}
//             or the{" "}
//             <a
//               href="https://nextjs.org/learn?utm_source=create-next-app&utm_medium=appdir-template-tw&utm_campaign=create-next-app"
//               target="_blank"
//               rel="noopener noreferrer"
//             >
//               Learning
//             </a>{" "}
//             center.
//           </p>
//         </div>
//         <div className={styles.ctas}>
//           <a
//             className={styles.primary}
//             href="https://vercel.com/new?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             <Image
//               className={styles.logo}
//               src="/vercel.svg"
//               alt="Vercel logomark"
//               width={16}
//               height={14}
//             />
//             Deploy Now
//           </a>
//           <a
//             className={styles.secondary}
//             href="https://nextjs.org/docs?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
//             target="_blank"
//             rel="noopener noreferrer"
//           >
//             Documentation
//           </a>
//         </div>
//       </main>
//     </div>
//   );
// }
