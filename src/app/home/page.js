import Intro from "../home/component/intro";
import Image from "next/image";

import Carousel from "../home/component/carousel";
import Faq from "../home/component/faq";
import Event from "../home/component/event-section";
import Imagsection2 from "../home/component/image2section";
import Imagesection1 from "../home/component/image1section";
import MemberSection from "../home/component/membersection";
import TestimonialSection from "../home/component/testimonial";

export default function Home() {
  return (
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
