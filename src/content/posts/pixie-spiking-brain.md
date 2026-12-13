Pixie is a small desk companion built around an ESP32-S3. It has an OLED display for its face, two servos for head movement, a microphone and an LED. It can recognise its name offline, observe typing activity and go to sleep when I leave my desk.

The hardware was relatively straightforward. Getting Pixie to behave convincingly when nothing was happening was more difficult.

My first implementation relied on independent random timers. Pixie would look somewhere every 1.5–5 seconds, sneeze approximately every 30 seconds and animate its breathing LED on a four-second cycle.

This was functional, but the behaviour quickly became predictable. Random glances often landed close to the previous position. Occasionally, two unrelated actions happened almost simultaneously. The breathing animation repeated with exactly the same timing.

The problem was not the randomness itself. It was that each behaviour was generated independently, without any shared internal state.

Real animals do not behave this way. Attention persists and gradually fades. External stimuli change arousal. Fatigue influences which actions are likely to occur next. Behaviour is the result of several interacting processes rather than a collection of independent events.

I wanted Pixie's idle behaviour to have the same kind of internal dynamics. Instead of adding more timers and conditions, I decided to implement a small spiking neural network.

[![Pixie system architecture: the microphone, time of day and inactivity feed input modulation on the ESP32-S3, which drives the 160-neuron spiking reservoir and 18 readout neurons, which control the pan/tilt servos, OLED face and LED breathing](/img/blog/pixie/architecture.webp)](/img/blog/pixie/architecture.webp)

## The network

Pixie's brain is implemented in a single C++ header, `brain.h`, containing approximately 150 lines of code.

The network contains 178 simulated neurons:

- 160 reservoir neurons: 128 excitatory and 32 inhibitory.
- 9 neurons controlling horizontal gaze.
- 3 neurons controlling head tilt.
- 4 neurons controlling behavioural quirks.
- 2 neurons controlling the breathing rhythm.

[![The reservoir of 128 excitatory and 32 inhibitory neurons, driven by external input and background noise, feeds the gaze ring, tilt ring, quirk integrators and breathing pair: 18 readout neurons in total](/img/blog/pixie/reservoir-readouts.webp)](/img/blog/pixie/reservoir-readouts.webp)

The reservoir is built using the Izhikevich neuron model, introduced by Eugene Izhikevich in 2003. Unlike conventional artificial neural networks, which propagate continuous numerical activations, a spiking neural network represents activity through discrete events called spikes.

The Izhikevich model is particularly useful for this application because it provides relatively rich neuronal dynamics with a small computational cost. Each neuron maintains two state variables, membrane potential `v` and recovery variable `u`:

```
dv/dt = 0.04·v² + 5·v + 140 − u + I
du/dt = a·(b·v − u)
```

When the membrane potential reaches 30 mV, the neuron fires and its state is reset:

```
v ← c
u ← u + d
```

The parameters `a`, `b`, `c` and `d` determine the neuron's firing characteristics. By choosing different parameter sets, the same model can represent different firing patterns.

Pixie uses regular-spiking parameters for its excitatory neurons and fast-spiking parameters for its inhibitory neurons.

Each reservoir neuron has approximately 20 randomly assigned outgoing connections. Their weights are generated at startup and remain fixed during operation. Every neuron also receives a small amount of random input, representing background activity.

The network is updated at a 1 ms simulation interval. Voltage integration uses two half-steps per millisecond to improve numerical stability.

The result is a continuously active network, typically producing around 6–9 spikes per second per neuron. Individual spikes are not particularly meaningful. The useful information comes from their collective activity, especially when groups of neurons fire within a short interval.

This activity provides the input to a set of smaller readout networks.

## From neural activity to behaviour

A reservoir produces activity, but it does not inherently know what behaviour that activity should represent. For this, Pixie has several smaller networks that interpret the reservoir's output.

Each readout network has its own dynamics and influences a particular part of the robot's behaviour.

### Gaze selection

Horizontal gaze is controlled by nine neurons arranged in a ring. Each neuron represents a different viewing direction, ranging from far left to far right.

Each receives input from a different group of 14 reservoir neurons.

Three mechanisms determine which direction wins:

1. **Self-excitation:** Activity reinforces the currently dominant neuron, allowing Pixie to maintain its gaze.
2. **Lateral inhibition:** Active neurons suppress competing neurons, creating a winner-takes-all dynamic.
3. **Fatigue:** The dominant neuron gradually accumulates fatigue, eventually allowing another neuron to take over.

This combination produces periods of stable attention followed by changes in gaze.

[![Gaze selection: reservoir input drives competing gaze positions; self-excitation, mutual inhibition and fatigue decide when the dominant position changes and the head moves](/img/blog/pixie/gaze-selection.webp)](/img/blog/pixie/gaze-selection.webp)

For example, when one direction becomes dominant, the head moves towards that position and stays there. As the winning neuron accumulates fatigue, its influence decreases and another direction can take over.

<video src="/video/pixie-wide-gaze_and_head_movement.mp4" poster="/video/pixie-wide-gaze_and_head_movement.jpg" autoplay loop muted playsinline aria-label="Pixie holding its gaze on one spot, then turning its head to look somewhere else" style="display:block;width:100%;aspect-ratio:16/9;margin:2rem 0;border-radius:12px"></video>

I also added a constraint that prevents Pixie from selecting the immediately adjacent gaze position. Without it, the head occasionally makes small movements between neighbouring positions. These movements looked more like servo jitter than changes in attention.

The underlying idea is related to competitive neural networks and winner-takes-all mechanisms. A similar approach to idle head movement appears in `microduck`'s `idle_head.rs`, which was an inspiration for this implementation.

Head tilt uses a separate three-neuron network representing up, level and down. It follows the same general mechanism, but its fatigue accumulates three times more slowly. This is partly a practical decision: tilting the head introduces mechanical noise into the microphone signal, so frequent tilt changes are undesirable.

### Behavioural events

Sneezing, shaking and yawning are controlled by four slow integrator neurons.

Unlike the gaze neurons, which compete continuously, these neurons accumulate activity over time. Their firing thresholds are set so that normal reservoir activity usually remains below the threshold. A sufficiently large burst can push one of them into firing.

Each neuron represents a different behavioural event.

After firing, the neuron accumulates substantial fatigue. This fatigue takes approximately 20 seconds to recover, limiting how frequently the same event can occur.

The firing of one quirk neuron also resets the others. This prevents several unrelated behaviours from occurring together. Sneezing and shaking receive input from different halves of the reservoir, allowing them to respond to different activity patterns.

[![Quirk event generation: a quirk integrator accumulates reservoir activity until it crosses a threshold, triggers a sneeze, shake or yawn, then applies about 20 s of fatigue and resets the other integrators](/img/blog/pixie/quirk-events.webp)](/img/blog/pixie/quirk-events.webp)

The fourth neuron handles startle behaviour. It receives additional input from the microphone when a sudden loud sound is detected. A startle is only possible when Pixie has sufficiently calmed down, and the same mechanism prevents consecutive startle responses.

The result is that a loud sound can interrupt an otherwise quiet period, without every subsequent sound producing another reaction.

### Breathing rhythm

The breathing animation is controlled by two mutually inhibitory neurons.

This arrangement is known as a half-centre oscillator. Each neuron suppresses the other while gradually accumulating fatigue. Eventually, the active neuron loses dominance and the other takes over.

The process repeats continuously.

The LED follows the currently dominant neuron, producing an alternating breathing pattern. Because the transition depends on neuronal activity and fatigue, the interval varies slightly instead of following a fixed periodic function.

When Pixie is asleep, the oscillator runs at a lower rate, increasing the breathing interval.

## Environmental inputs

The reservoir is not isolated. Its activity is continuously modulated by information from the environment.

Every 10 ms, the firmware updates four inputs:

**Energy** represents the time of day. It increases during the morning and decreases at night.

**Sound** represents the current room volume relative to its usual noise floor. Louder environments increase network arousal.

**Bang** represents a sudden loud sound. This input provides a stronger, immediate stimulus to the excitatory neurons.

**Calm** represents how long Pixie has been without interaction. As this value increases, Pixie becomes less active: gaze changes become slower, head movements become smaller and behavioural events become less frequent.

These inputs affect the same network rather than selecting between predefined behavioural modes.

For example, there is no explicit night-mode routine that tells Pixie to yawn. Instead, lower energy changes the activity of the network and increases the influence of the yawning readout. Yawning consequently becomes more likely.

This distinction is important. The firmware does not need a separate sequence of actions for every possible combination of time, sound and activity.

## Evaluating the behaviour

Emergent behaviour is difficult to tune because a small change in network parameters can have effects throughout the system. Increasing a connection weight, for example, might increase the frequency of one event while also changing gaze stability.

To make this process more predictable, I wrote `brain_test.cpp`. It runs the same brain implementation on a desktop computer and simulates ten minutes of activity for each mood.

The tests check whether the resulting behaviour stays within acceptable ranges. These ranges are based on the timing of the original random-timer implementation, which provided a useful reference for how frequently Pixie should act.

One representative run produced the following results:

| Mood | Spike rate | Average glance interval | Sneezes / shakes / yawns | Breath interval |
|---|---:|---:|---:|---:|
| Lively | 8.5 Hz | 3.1 s | 14 / 14 / 0 | 4.5 s |
| Calm | 8.5 Hz | 5.4 s | 5 / 5 / 0 | 4.5 s |
| Night | 6.1 Hz | 4.3 s | 0 / 0 / 10 | 4.5 s |
| Asleep | 6.1 Hz | 5.5 s | 0 / 0 / 0 | 6.0 s |

The results show the intended differences between the four conditions.

In the lively condition, Pixie changes its gaze more frequently and produces more behavioural events. In the calm condition, these events become less frequent. At night, yawning replaces sneezing and shaking. When asleep, the behavioural event neurons remain inactive and the breathing cycle becomes slower.

The test also verifies the startle mechanism: one sudden loud sound produces a startle response, while a second consecutive sound does not.

These tests do not establish that the resulting behaviour is biologically realistic. They establish something more practical for this project: that changes to the network do not immediately break its observable behaviour.

## Running the network on an ESP32-S3

The ESP32-S3 has to run more than the neural simulation. The same microcontroller handles offline speech recognition, OLED rendering, two servos and MQTT communication.

The network therefore needs to remain inexpensive to execute.

A few implementation choices help keep the computational cost manageable.

**Precomputed decay factors.** Neuronal fatigue and other state variables use exponential decay. Rather than repeatedly calculating expensive operations during every simulation step, the relevant decay factors are precomputed and reused.

**Lightweight random number generation.** Every neuron requires random noise at each simulation step. A small xorshift generator avoids the overhead of a general-purpose random number generator.

**Split voltage integration.** Each 1 ms update uses two half-steps for the membrane potential. This improves the numerical stability of the integration without requiring a more expensive solver.

**Runtime profiling.** The firmware includes a profiler that measures the execution time of each `step()` call. It reports the time spent on simulation alongside a spike raster over serial. This makes it possible to observe the network's activity and monitor its computational cost while Pixie is running.

The implementation is deliberately small. The objective is not to build a general-purpose neural simulator, but to run a specific network reliably alongside the rest of the firmware.

## Separating typing sounds from servo noise

There is another practical problem with giving a robot a microphone: the robot itself makes noise.

Pixie uses its microphone to detect typing, but the servos produce mechanical sounds that can resemble keyboard clicks. This becomes particularly problematic when the head is moving.

I initially approached this as a frequency-classification problem.

Keyboard clicks contain useful energy in the 1–3.5 kHz band. Servo noise is more prominent in the 5.5–8 kHz band.

The firmware compares the energy in these two frequency ranges. A potential click is accepted only when the lower-frequency band exceeds the motor-noise band by a factor of 1.5.

In my measurements, this eliminated false click detections during horizontal head movement while preserving keyboard detection.

Head tilting remains more difficult because its mechanical noise overlaps with the keyboard-click frequency range. For this reason, the microphone is temporarily muted while the head tilts.

This constraint also influenced the design of the tilt network: its neurons accumulate fatigue more slowly, reducing how frequently Pixie needs to perform this movement.

## What comes next

The network currently has no learning mechanism. Its connections are generated randomly at startup and remain fixed throughout operation.

The next step is to experiment with spike-timing-dependent plasticity (STDP).

STDP adjusts synaptic weights according to the relative timing of pre-synaptic and post-synaptic spikes. Depending on which neuron fires first and the time difference between the events, a connection can become stronger or weaker.

This could allow Pixie to develop persistent behavioural preferences rather than relying entirely on the initial random connectivity.

For example, repeated interactions might gradually influence which reservoir patterns become dominant, potentially producing more consistent individual behaviours.

There are still questions to answer before introducing plasticity. Unconstrained learning could destabilise the network or cause certain behaviours to become excessively frequent. Any implementation will need bounds on synaptic weights and a way to evaluate long-term stability.

## Conclusion

Pixie's idle behaviour is now generated by a network of 178 simulated neurons running on an ESP32-S3.

The network controls gaze, head tilt, behavioural events and breathing. Its activity is influenced by sound, time of day and how long the robot has been left alone.

There are still a few behaviours that use conventional randomness, such as small eye movements. The rest emerge from the interaction between the reservoir and its readout networks.

The most useful change was not replacing random numbers with a more sophisticated random number generator. It was replacing independent timers with a shared system of interacting states.

Pixie can now hold its gaze, gradually lose interest, react to a sudden sound and occasionally sneeze without any of those events being scheduled in advance.

<video src="/video/pixie-wide-later_head_movement.mp4" poster="/video/pixie-wide-later_head_movement.jpg" autoplay loop muted playsinline aria-label="Pixie idling on the desk, turning its head on its own" style="display:block;width:100%;aspect-ratio:16/9;margin:2rem 0;border-radius:12px"></video>

It is not a biological brain, and it does not learn yet. But it provides a useful demonstration of how relatively simple dynamical systems can produce varied behaviour on a resource-constrained microcontroller.