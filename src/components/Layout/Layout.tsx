import { CalendarPage } from "../CalendarPage/CalendarPage";
import { Sidebar } from "./Sidebar/Sidebar";
import { Header } from "./Header/Header";

import "./Layout.scss";

export const Layout = () => {
  return (
    <div className="layout">
      <Header />

      <div className="layout__content">
        <Sidebar />
        <main className="layout__main">
          <CalendarPage />
        </main>
      </div>
    </div>
  );
};
