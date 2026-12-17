// Keep invocation logging active for static requests, including the studio.
export default {
    fetch(request, env) {
        return env.ASSETS.fetch(request)
    },
}
