"use strict";

const tester = require("tester")
    , clp = require("..")
    ;

tester.describe("clp", test => {

    test.should("parse complex options", () => {
	test.expect(clp(["x", "-fo", "--test", "bar"])).toEqual({
            f: true,
            o: true,
            test: "bar",
	    _ : ["x"]
	});
    });

    test.should("handle --", () => {
	test.expect(clp(["-f", "--", "-fo", "--test", "bar"])).toEqual({
            f: true,
	    _ : ["-fo", "--test", "bar"]
	});
    });

    test.it("boolean options", () => {
	var argv = clp([ "-x", "-z", "one", "two", "three" ]);
	test.expect(argv).toEqual({
	    x: true,
	    z: "one",
	    _ : [ "two", "three" ]
	});
    });

    test.it("boolean and --x=true", () => {
	var parsed = clp(["--boool", "--other=true"]);

	test.expect(parsed.boool).toBe(true);
	test.expect(parsed.other).toBe("true");

	parsed = clp(["--boool", "--other=false"]);
	test.expect(parsed.boool).toEqual(true);
	test.expect(parsed.other).toEqual("false");
    });

    test.it("values starting with a dash and whitespace (e.g. Markdown lists)", () => {
	var desc = "- first item\n- second item";
	test.expect(clp(["publish", "-d", desc])).toEqual({
	    d: desc,
	    _ : ["publish"]
	});
	test.expect(clp(["--description", desc, "-x"])).toEqual({
	    description: desc,
	    x: true,
	    _ : []
	});
	test.expect(clp(["- just a value"])).toEqual({
	    _ : ["- just a value"]
	});
    });

    test.it("multi-line Markdown values for short and long options", () => {
	var notes = "- Fixed a bug (#1)\n- Added a feature (#2)";
	test.expect(clp(["publish", "-d", notes, "--tag", "v1"])).toEqual({
	    d: notes,
	    tag: "v1",
	    _ : ["publish"]
	});
	test.expect(clp(["--notes=" + notes])).toEqual({
	    notes: notes,
	    _ : []
	});
    });

    test.it("values starting with a dash and other whitespace", () => {
	test.expect(clp(["-d", "-\tindented"])).toEqual({ d: "-\tindented", _ : [] });
	test.expect(clp(["--foo", "-\nnext line"])).toEqual({ foo: "-\nnext line", _ : [] });
	test.expect(clp(["-d", "-  two spaces"])).toEqual({ d: "-  two spaces", _ : [] });
    });

    test.it("dash-space values after grouped short flags", () => {
	test.expect(clp(["-ab", "- value"])).toEqual({
	    a: true,
	    b: "- value",
	    _ : []
	});
    });

    test.it("repeated options with dash-space values", () => {
	test.expect(clp(["-d", "- one", "-d", "- two"])).toEqual({
	    d: ["- one", "- two"],
	    _ : []
	});
    });

    test.it("dash-space positional arguments", () => {
	test.expect(clp(["x", "- item", "-y"])).toEqual({
	    y: true,
	    _ : ["x", "- item"]
	});
	test.expect(clp(["-- item"])).toEqual({ _ : ["-- item"] });
	test.expect(clp(["-d", "- a", "rest"])).toEqual({ d: "- a", _ : ["rest"] });
    });

    test.it("still treats real flags as flags", () => {
	test.expect(clp(["-d", "-x"])).toEqual({ d: true, x: true, _ : [] });
	test.expect(clp(["--foo", "-x"])).toEqual({ foo: true, x: true, _ : [] });
	test.expect(clp(["--foo", "--bar"])).toEqual({ foo: true, bar: true, _ : [] });
	test.expect(clp(["-d", "--bar"])).toEqual({ d: true, bar: true, _ : [] });
    });

    test.it("keeps handling a lone dash as before", () => {
	test.expect(clp(["-", "a"])).toEqual({ _ : ["-", "a"] });
	test.expect(clp(["-d", "-"])).toEqual({ d: "-", _ : [] });
	test.expect(clp(["--foo", "-"])).toEqual({ foo: true, _ : ["-"] });
    });
});
