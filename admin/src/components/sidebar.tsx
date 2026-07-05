const Sidebar = () => {
	return (
		<aside className="h-screen w-64 bg-slate-900 text-white p-6">
            {/* logo  */}
			<div className="mb-8 text-2xl font-bold">Admin Panel</div>

			<nav>
				<ul className="space-y-3">
					<li>
						<a href="#dashboard" className="block rounded px-3 py-2 hover:bg-slate-800">
							Dashboard
						</a>
					</li>
					<li>
						<a href="#business-owner" className="block rounded px-3 py-2 hover:bg-slate-800">
							Business Owner
						</a>
					</li>
					<li>
						<a href="#users" className="block rounded px-3 py-2 hover:bg-slate-800">
							Users
						</a>
					</li>
					<li>
						<a href="#reports" className="block rounded px-3 py-2 hover:bg-slate-800">
							Reports
						</a>
					</li>
				</ul>
			</nav>
		</aside>
	);
};

export default Sidebar;
