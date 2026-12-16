# Every number on screen in the Trapping Rain Water film comes from this file's output (examples.json).
import json

H = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]   # LeetCode 42, example 1 -> 6

def brute(h):
    steps, water = 0, []
    for i in range(len(h)):
        lm = rm = 0
        for j in range(i + 1): lm = max(lm, h[j]); steps += 1
        for j in range(i, len(h)): rm = max(rm, h[j]); steps += 1
        water.append(min(lm, rm) - h[i])
    return water, steps

def prefix(h):
    n = len(h); L = [0]*n; R = [0]*n
    L[0] = h[0]
    for i in range(1, n): L[i] = max(L[i-1], h[i])
    R[-1] = h[-1]
    for i in range(n-2, -1, -1): R[i] = max(R[i+1], h[i])
    return L, R, [min(L[i], R[i]) - h[i] for i in range(n)]

def two_ptr(h):
    l, r, lm, rm, total, log = 0, len(h)-1, 0, 0, 0, []
    while l < r:
        if h[l] < h[r]:
            lm = max(lm, h[l]); add = lm - h[l]; total += add
            log.append(dict(side="L", i=l, h=h[l], lm=lm, rm=rm, add=add, total=total, l=l, r=r)); l += 1
        else:
            rm = max(rm, h[r]); add = rm - h[r]; total += add
            log.append(dict(side="R", i=r, h=h[r], lm=lm, rm=rm, add=add, total=total, l=l, r=r)); r -= 1
    return total, log

# prerequisite mini-examples
RUN = [3, 1, 4, 1, 5, 9, 2, 6]               # running max demo
run_max = [max(RUN[:i+1]) for i in range(len(RUN))]
BUCKET = (5, 3)                               # walls 5 and 3 -> water level 3

w, steps = brute(H); L, R, W = prefix(H); total, log = two_ptr(H)
assert sum(w) == sum(W) == total == 6 and w == W
# a second check input (LeetCode 42 example 2)
assert sum(prefix([4,2,0,3,2,5])[2]) == two_ptr([4,2,0,3,2,5])[0] == 9
out = dict(H=H, water=W, total=total, leftMax=L, rightMax=R, level=[min(a,b) for a,b in zip(L,R)],
           bruteSteps=steps, n=len(H), twoPtr=log, run=RUN, runMax=run_max, bucket=BUCKET,
           example2=dict(H=[4,2,0,3,2,5], total=9))
json.dump(out, open("examples.json", "w"), indent=1)
print("total", total, "water", W); print("L", L); print("R", R); print("brute steps", steps)
for s in log: print(s)
