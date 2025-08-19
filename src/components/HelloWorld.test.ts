import { mount } from "@vue/test-utils";
import HelloWorld from "./HelloWorld.vue";

describe("HelloWorld.vue", () => {
    it("renders props.msg when passed", () => {
        const wrapper = mount(HelloWorld, {
            props: { msg: "Hello Vitest" }
        });
        expect(wrapper.text()).toContain("Hello Vitest");
    });

    it("emits increment event on button click", async () => {
        const wrapper = mount(HelloWorld, { props: { msg: "Test" } });
        await wrapper.get("button").trigger("click");
        expect(wrapper.emitted()).toHaveProperty("increment");
    });
});
