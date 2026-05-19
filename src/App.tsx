/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Header from "./components/Header";
import FBDataTool from "./components/FBDataTool";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen bg-academic-bg">
      <Header />
      <main className="pt-20">
        <FBDataTool />
      </main>
      <Footer />
    </div>
  );
}

