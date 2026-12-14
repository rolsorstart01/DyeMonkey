import { DoodleDefs } from './components/Doodles.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Collection from './components/Collection.jsx';
import Story from './components/Story.jsx';
import Values from './components/Values.jsx';
import { Follow, Footer } from './components/Follow.jsx';
import BagDrawer from './components/BagDrawer.jsx';

export default function App() {
  return (
    <>
      <DoodleDefs />
      <Header />
      <main>
        <Hero />
        <Collection />
        <Story />
        <Values />
        <Follow />
      </main>
      <Footer />
      <BagDrawer />
    </>
  );
}
