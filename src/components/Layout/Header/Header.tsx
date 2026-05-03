import {
  FiBell,
  FiChevronDown,
  FiHelpCircle,
  FiMessageCircle,
  FiSearch,
  FiUser,
} from "react-icons/fi";

import "./Header.scss";

export const Header = () => {
  return (
    <header className="header">
      <div className="header__brand">Impekable</div>
      <div className="header__main">
        <label className="header__search">
          <FiSearch />
          <input
            type="search"
            placeholder="Search transactions, invoices or help"
          />
        </label>

        <div className="header__actions">
          <button className="header__icon-button" type="button">
            <FiHelpCircle />
          </button>

          <button className="header__icon-button" type="button">
            <FiMessageCircle />
          </button>

          <button
            className="header__icon-button header__icon-button--notified"
            type="button"
          >
            <FiBell />
          </button>

          <div className="header__divider" />

          <button className="header__user" type="button">
            <span>John Doe</span>
            <FiChevronDown className="header__chevron" />
            <span className="header__avatar">
              <FiUser />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
