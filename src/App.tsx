import { MantineProvider } from "@mantine/core";
import { Routes, Route } from "react-router";
import Index from "./pages/index/Index";
import "@mantine/core/styles.css";
import "./App.css";

function App() {
	return (
		<MantineProvider defaultColorScheme="dark">
			<Routes>
				<Route path="/" element={<Index />} />
			</Routes>
		</MantineProvider>
	);
}

export default App;
