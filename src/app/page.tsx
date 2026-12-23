import type { Metadata } from "next";
import {
  Navbar,
  Hero,
  HowItWorks,
  Features,
  Faq,
  CallToAction,
  Footer,
} from "@/components/landing";
import styles from "@/components/landing/Landing.module.css";

export const metadata: Metadata = {
  title: "Fluentia | বাংলায় বুঝে ইংরেজি শিখুন",
  description: "বাংলায় ব্যাখ্যাসহ ইংরেজি অনুশীলন করুন। লেভেল টেস্ট দিয়ে ব্যাকরণ, শব্দভান্ডার ও লেখার দক্ষতা নিয়ে কাজ শুরু করুন।",
};

export default function HomePage() {
  return (
    <div className={styles.site}>
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <Faq />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
